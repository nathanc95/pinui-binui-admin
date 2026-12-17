<script setup>
import { computed, onMounted, ref } from 'vue';
import DeveloperFinder from '@/components/DeveloperFinder.vue';
import DeveloperForm from '@/components/DeveloperForm.vue';
import SearchBrief from '@/components/SearchBrief.vue';
import SendPanel from '@/components/SendPanel.vue';
import { ACTIONS, describe, formatDay, formatTime, SERVICES } from '@/lib/applications';
import { api } from '@/services/api';

const props = defineProps({ id: { type: String, required: true } });
const emit = defineEmits(['changed']);
const data = ref(null);
const error = ref('');
const busy = ref(false);
const panel = ref(''); // '' | 'edit' | 'change' | 'resend'
const note = ref('');

const app = computed(() => data.value?.application);
const isProject = computed(() => app.value?.serviceType === 'project_info');
const showSend = computed(() => app.value.nextAction === 'send' || panel.value === 'resend');
const showForm = computed(() => app.value.developer && (['verify_contact', 'call_developer'].includes(app.value.nextAction) || panel.value === 'edit'));
const showFinder = computed(() => app.value.nextAction === 'find_developer' || panel.value === 'change');
const replyLink = computed(() => {
  const reply = data.value.brief?.reply;
  if (reply) return `mailto:${app.value.email}?subject=${encodeURIComponent(reply.subject)}&body=${encodeURIComponent(reply.body.replaceAll('\n', '\r\n'))}`;
  const subject = app.value.project ? `${app.value.project.complexName}, ${app.value.project.cityName.en}` : SERVICES[app.value.serviceType];
  return `mailto:${app.value.email}?subject=${encodeURIComponent(subject)}`;
});

async function load() {
  data.value = await api.application(props.id);
  panel.value = '';
}
async function run(task) {
  busy.value = true;
  error.value = '';
  try {
    await task();
    await load();
    emit('changed');
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
onMounted(() => load().catch((err) => { error.value = err.message; }));

const update = (body) => run(() => api.updateApplication(props.id, body));
const link = (developer) => run(() => api.linkDeveloper(app.value.complexId, developer.developerId));
const inDays = (days) => new Date(Date.now() + days * 86_400_000).toISOString();
const addNote = () => run(async () => {
  await api.updateApplication(props.id, { note: note.value });
  note.value = '';
});
const grant = () => run(async () => {
  await api.setMembership(app.value.email, true);
  await api.updateApplication(props.id, { status: 'closed', note: 'Membership granted' });
});
</script>

<template>
  <section aria-label="Application" class="min-w-0 space-y-5">
    <RouterLink :to="{ name: 'applications' }" class="link text-sm lg:hidden">← All applications</RouterLink>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <p v-if="!app && !error" class="text-muted">Loading…</p>
    <template v-if="app">
      <header>
        <p class="kicker">{{ SERVICES[app.serviceType] }} · received {{ formatTime(app.createdAt) }}</p>
        <h2 class="mt-1 text-2xl font-bold">
          <template v-if="app.project"><template v-if="app.project.complexNameLatin">{{ app.project.complexNameLatin }} · </template><bdi>{{ app.project.complexName }}</bdi>, {{ app.project.cityName.en }}</template>
          <template v-else>{{ app.name }}</template>
        </h2>
      </header>

      <!-- The one thing to do next -->
      <div class="space-y-4 border-2 border-ink bg-sheet p-5">
        <div>
          <p class="display text-3xl">{{ ACTIONS[app.nextAction].label }}</p>
          <p class="mt-2 text-sm text-muted">{{ data.brief && app.nextAction === 'handle_request' ? 'Check the apartments below, then email the customer. The reply opens already written in their language: edit it before you send it.' : ACTIONS[app.nextAction].help }}</p>
        </div>

        <DeveloperFinder v-if="isProject && showFinder" :project="app.project" :suggestions="data.suggestions" @select="link" />
        <DeveloperForm v-if="showForm" :key="app.developer.updatedAt" :developer="app.developer" @saved="run(async () => {})" />
        <SendPanel v-if="isProject && showSend" :key="`${app.shareConsentAt}${app.developer.updatedAt}`" :application="app" @sent="run(async () => {})" @failed="load" />

        <div class="flex flex-wrap gap-2">
          <template v-if="app.status === 'sent'">
            <button type="button" class="btn btn-primary" :disabled="busy" @click="update({ status: 'replied' })">Developer replied</button>
            <button v-if="app.developer?.verifiedAt && panel !== 'resend'" type="button" class="btn" :disabled="busy" @click="panel = 'resend'">Send a reminder</button>
            <button type="button" class="btn" :disabled="busy" @click="update({ followUpAt: inDays(5) })">Follow up in 5 days</button>
          </template>
          <button v-if="['call_developer', 'verify_contact', 'send'].includes(app.nextAction)" type="button" class="btn" :disabled="busy" @click="update({ status: 'sent' })">I contacted them myself</button>
          <template v-if="['answer_investor', 'handle_request'].includes(app.nextAction)">
            <a :href="replyLink" class="btn btn-primary">Email {{ app.name }}</a>
            <button v-if="app.serviceType === 'membership_access' && !data.investor.isMember" type="button" class="btn btn-primary" :disabled="busy" @click="grant">Grant membership and close</button>
          </template>
          <button v-if="app.status !== 'closed'" type="button" class="btn" :disabled="busy" @click="update({ status: 'closed' })">Close application</button>
          <button v-else type="button" class="btn" :disabled="busy" @click="update({ status: 'new' })">Reopen</button>
        </div>
      </div>

      <div class="grid gap-5 xl:grid-cols-2 xl:items-start">
        <SearchBrief v-if="data.brief" :brief="data.brief" :timeline="app.timeline" />
        <section class="sheet space-y-2 p-4 text-sm">
          <h3 class="kicker !text-ink">Investor</h3>
          <p v-if="app.name !== app.email || data.investor.isMember" class="font-semibold">{{ app.name }} <span v-if="data.investor.isMember" class="text-tier-a">· member</span></p>
          <p><a :href="`mailto:${app.email}`" class="link">{{ app.email }}</a><template v-if="app.phone"> · <a :href="`tel:${app.phone}`" class="link">{{ app.phone }}</a></template></p>
          <p class="text-muted">Writes in {{ app.locale === 'fr' ? 'French' : 'English' }}</p>
          <p v-if="app.message" class="whitespace-pre-line border-l-4 border-mark pl-3">{{ app.message }}</p>
          <a v-if="app.dealUrl" :href="app.dealUrl" target="_blank" rel="noopener" class="link">Open the deal ↗</a>
          <label v-if="isProject" class="flex items-start gap-2 pt-2">
            <input type="checkbox" class="mt-0.5 size-4" :checked="Boolean(app.shareConsentAt)" :disabled="busy" @change="update({ shareConsent: $event.target.checked })" />
            <span>Agreed to share their details with the developer
              <span class="help block">{{ app.shareConsentAt ? `Since ${formatTime(app.shareConsentAt)}` : 'Tick only if the investor told you so. Otherwise the email leaves out their name, contact details and message.' }}<template v-if="!app.shareConsentAt && app.status === 'new' && app.developer?.autoSend"> Automatic sending is on, so ticking this emails the developer now.</template></span>
            </span>
          </label>
        </section>

        <section v-if="isProject" class="sheet space-y-2 p-4 text-sm">
          <h3 class="kicker !text-ink">Developer</h3>
          <template v-if="app.developer">
            <p class="font-semibold"><bdi>{{ app.developer.name }}</bdi> <span :class="app.developer.verifiedAt ? 'text-tier-a' : 'text-tier-d'">· {{ app.developer.verifiedAt ? 'verified' : 'not verified' }}</span></p>
            <p v-if="app.developer.contactName">{{ app.developer.contactName }}</p>
            <p>
              <a v-if="app.developer.email" :href="`mailto:${app.developer.email}`" class="link">{{ app.developer.email }}</a>
              <template v-if="app.developer.phone"> · <a :href="`tel:${app.developer.phone}`" class="link">{{ app.developer.phone }}</a></template>
            </p>
            <p class="text-muted">Automatic sending is {{ app.developer.autoSend ? 'on' : 'off' }}.</p>
            <p class="flex gap-4">
              <button type="button" class="link" @click="panel = panel === 'edit' ? '' : 'edit'">Edit contact</button>
              <button type="button" class="link" @click="panel = panel === 'change' ? '' : 'change'">Wrong developer?</button>
            </p>
          </template>
          <p v-else class="text-muted">Not identified yet.</p>
          <p v-if="app.sentAt" class="border-t border-line pt-2">Last contacted {{ formatTime(app.sentAt) }} ({{ app.sentVia === 'email' ? 'by email' : 'outside this app' }})<template v-if="app.status === 'sent'">, follow up {{ formatDay(app.followUpAt) }}</template></p>
        </section>
      </div>

      <section class="sheet p-4 text-sm">
        <h3 class="kicker !text-ink">Notes and history</h3>
        <form class="mt-3 flex gap-2" @submit.prevent="addNote">
          <input v-model="note" class="input !mt-0" maxlength="4000" required aria-label="Note" placeholder="Add a note for the team" />
          <button type="submit" class="btn" :disabled="busy || !note.trim()">Add</button>
        </form>
        <ol class="mt-3 divide-y divide-line">
          <li v-for="(entry, i) in [...app.history].reverse()" :key="i" class="py-2">
            <p class="whitespace-pre-line" :class="{ 'text-tier-d': entry.type === 'send_failed' }">{{ describe(entry) }}</p>
            <p class="help">{{ formatTime(entry.at) }} · {{ entry.by === 'system' ? 'automatic' : entry.by }}</p>
          </li>
          <li class="py-2"><p>Application received</p><p class="help">{{ formatTime(app.createdAt) }}</p></li>
        </ol>
      </section>
    </template>
  </section>
</template>
