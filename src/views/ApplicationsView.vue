<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import ApplicationDetail from '@/components/ApplicationDetail.vue';
import { ACTIONS, age, countByQueue, formatDay, QUEUES, selectApplications, SERVICES } from '@/lib/applications';
import { api } from '@/services/api';

defineProps({ id: { type: String, default: '' } });
const items = ref(null);
const error = ref('');
const queue = ref('todo');
const action = ref('');
const term = ref('');

async function load() {
  error.value = '';
  try {
    items.value = (await api.applications()).items;
  } catch (err) {
    error.value = err.message;
  }
}
onMounted(load);
watch(queue, () => { action.value = ''; });

const counts = computed(() => countByQueue(items.value ?? []));
const shown = computed(() => selectApplications(items.value ?? [], { queue: queue.value, action: action.value, term: term.value }));
/** Only the actions present in this queue, with how many wait for each. */
const actions = computed(() => {
  const inQueue = selectApplications(items.value ?? [], { queue: queue.value });
  return Object.keys(ACTIONS)
    .map((key) => [key, inQueue.filter((a) => a.nextAction === key).length])
    .filter(([, count]) => count);
});
const urgent = (a) => ['follow_up', 'answer_investor'].includes(a.nextAction);
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[26rem_1fr] lg:items-start">
    <section aria-label="Applications" :class="{ 'max-lg:hidden': id }">
      <div class="flex items-end justify-between">
        <h1 class="display text-4xl">Applications</h1>
        <button type="button" class="link text-sm" @click="load">Refresh</button>
      </div>
      <div role="group" aria-label="Queue" class="mt-4 flex border-b-2 border-rule font-mono text-xs font-semibold uppercase">
        <button
          v-for="[key, label] in QUEUES" :key="key" type="button" :aria-pressed="queue === key"
          class="px-3 py-2" :class="queue === key ? 'bg-ink text-paper' : 'text-muted hover:text-ink'" @click="queue = key"
        >{{ label }} <span class="num">{{ counts[key] }}</span></button>
      </div>
      <div class="mt-3 flex gap-2">
        <input v-model="term" type="search" class="input !mt-0" aria-label="Search" placeholder="Investor, project, developer" />
        <select v-model="action" class="input !mt-0 !w-44" aria-label="Next action">
          <option value="">Any action</option>
          <option v-for="[key, count] in actions" :key="key" :value="key">{{ ACTIONS[key].label }} ({{ count }})</option>
        </select>
      </div>

      <p v-if="error" role="alert" class="notice-error mt-3">{{ error }}</p>
      <p v-else-if="!items" class="mt-4 text-sm text-muted">Loading…</p>
      <p v-else-if="!shown.length" class="mt-4 text-sm text-muted">
        {{ queue === 'todo' && !term && !action ? 'All caught up. New applications appear here.' : 'No application matches.' }}
      </p>
      <ul v-else class="mt-3 divide-y divide-line border border-line bg-sheet">
        <li v-for="a in shown" :key="a.leadId">
          <RouterLink
            :to="{ name: 'applications', params: { id: a.leadId } }" class="block border-l-4 px-3 py-3 hover:bg-mark-soft"
            :class="a.leadId === id ? 'border-ink bg-mark-soft' : 'border-transparent'"
          >
            <span class="flex items-baseline justify-between gap-3">
              <span class="kicker" :class="urgent(a) ? '!text-tier-d' : '!text-ink'">{{ ACTIONS[a.nextAction].label }}</span>
              <span class="num shrink-0 text-xs text-muted">{{ a.nextAction === 'waiting' ? `until ${formatDay(a.followUpAt)}` : age(a.createdAt) }}</span>
            </span>
            <span class="mt-1 block truncate font-semibold">
              <template v-if="a.project"><template v-if="a.project.complexNameLatin">{{ a.project.complexNameLatin }} · </template><bdi>{{ a.project.complexName }}</bdi>, {{ a.project.cityName.en }}</template>
              <template v-else>{{ SERVICES[a.serviceType] }}</template>
            </span>
            <span class="block truncate text-sm text-muted">{{ a.name }}<template v-if="a.developer"> → <bdi>{{ a.developer.name }}</bdi></template></span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <ApplicationDetail v-if="id" :id="id" :key="id" @changed="load" />
    <p v-else class="hidden border border-dashed border-ink/40 p-10 text-center text-muted lg:block">Choose an application to see its next step.</p>
  </div>
</template>
