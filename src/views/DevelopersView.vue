<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import DeveloperFinder from '@/components/DeveloperFinder.vue';
import DeveloperForm from '@/components/DeveloperForm.vue';
import { api } from '@/services/api';

const props = defineProps({ id: { type: String, default: '' } });
const router = useRouter();
const items = ref(null);
const error = ref('');
const term = ref('');
const projectTerm = ref('');
const found = ref(null);
const saved = ref(false);

const shown = computed(() => (items.value ?? []).filter((d) => [
  d.name, d.contactName, d.email, ...d.projects.flatMap((p) => [p.complexName, p.complexNameLatin, p.city, p.cityName.en]),
].some((v) => v?.toLowerCase().includes(term.value.trim().toLowerCase()))));
const current = computed(() => items.value?.find((d) => d.developerId === props.id));
const nameOf = (developerId) => items.value.find((d) => d.developerId === developerId)?.name;

async function run(task) {
  error.value = '';
  try {
    await task();
    items.value = (await api.developers()).items;
  } catch (err) {
    error.value = err.message;
  }
}
onMounted(() => run(async () => {}));
watch(() => props.id, () => { found.value = null; projectTerm.value = ''; saved.value = false; });

const open = (developer) => run(async () => {
  await router.push({ name: 'developers', params: { id: developer.developerId } });
});
const searchProjects = () => run(async () => { found.value = (await api.complexes(projectTerm.value.trim())).items; });
const link = (complexId, developerId) => run(async () => {
  await api.linkDeveloper(complexId, developerId);
  found.value = null;
});
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-[26rem_1fr] lg:items-start">
    <section aria-label="Developers" :class="{ 'max-lg:hidden': id }">
      <div class="flex items-end justify-between">
        <h1 class="display text-4xl">Developers</h1>
        <RouterLink :to="{ name: 'developers', params: { id: 'new' } }" class="btn btn-primary">Add</RouterLink>
      </div>
      <input v-model="term" type="search" class="input !mt-4" aria-label="Search" placeholder="Company, contact, project, city" />
      <p v-if="!items && !error" class="mt-4 text-sm text-muted">Loading…</p>
      <p v-else-if="items && !shown.length" class="mt-4 text-sm text-muted">{{ items.length ? 'No developer matches.' : 'No developer yet.' }}</p>
      <ul v-else-if="items" class="mt-3 divide-y divide-line border border-line bg-sheet">
        <li v-for="d in shown" :key="d.developerId">
          <RouterLink :to="{ name: 'developers', params: { id: d.developerId } }" class="block border-l-4 border-transparent px-3 py-3 hover:bg-mark-soft" active-class="!border-ink bg-mark-soft">
            <bdi class="font-semibold">{{ d.name }}</bdi>
            <span class="block truncate text-sm text-muted">{{ d.email || d.phone || 'No contact details' }}</span>
            <span class="text-xs">
              {{ d.projects.length }} {{ d.projects.length === 1 ? 'project' : 'projects' }} ·
              <span :class="d.verifiedAt ? 'text-tier-a' : 'text-tier-d'">{{ d.verifiedAt ? 'verified' : 'not verified' }}</span><template v-if="d.autoSend"> · automatic</template>
            </span>
          </RouterLink>
        </li>
      </ul>
    </section>

    <section class="min-w-0 space-y-5" aria-label="Developer">
      <RouterLink v-if="id" :to="{ name: 'developers' }" class="link text-sm lg:hidden">← All developers</RouterLink>
      <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
      <div v-if="id === 'new'" class="sheet space-y-4 p-5">
        <h2 class="text-2xl font-bold">Add a developer</h2>
        <DeveloperFinder @select="open" />
      </div>
      <template v-else-if="current">
        <div class="sheet space-y-4 p-5">
          <h2 class="text-2xl font-bold"><bdi>{{ current.name }}</bdi></h2>
          <p v-if="saved" role="status" class="notice-ok">Contact saved.</p>
          <DeveloperForm :key="current.developerId + current.updatedAt" :developer="current" @saved="run(async () => { saved = true; })" />
        </div>
        <div class="sheet p-5 text-sm">
          <h3 class="kicker !text-ink">Projects</h3>
          <p v-if="!current.projects.length" class="mt-2 text-muted">No project linked yet.</p>
          <ul class="divide-y divide-line">
            <li v-for="p in current.projects" :key="p.complexId" class="flex items-center justify-between gap-3 py-2">
              <span><template v-if="p.complexNameLatin">{{ p.complexNameLatin }} · </template><bdi class="font-semibold">{{ p.complexName }}</bdi>, {{ p.cityName.en }} <span class="num text-muted">{{ p.complexId }}</span></span>
              <button type="button" class="link" @click="link(p.complexId, null)">Unlink</button>
            </li>
          </ul>
          <form class="mt-3 flex gap-2" @submit.prevent="searchProjects">
            <input v-model="projectTerm" type="search" required class="input !mt-0" dir="auto" aria-label="Find a project" placeholder="Link a project: name, city, plan or number" />
            <button type="submit" class="btn">Find</button>
          </form>
          <p v-if="found && !found.length" class="mt-2 text-muted">No project found.</p>
          <ul v-else-if="found" class="mt-2 max-h-72 divide-y divide-line overflow-y-auto border border-line">
            <li v-for="c in found" :key="c.complexId" class="flex items-center justify-between gap-3 p-3">
              <span><bdi class="font-semibold">{{ c.complexName }}</bdi> · <bdi>{{ c.city }}</bdi> <span class="num text-muted">{{ c.complexId }}</span>
                <span v-if="c.developerId && c.developerId !== id" class="block text-tier-d">Currently linked to <bdi>{{ nameOf(c.developerId) }}</bdi></span>
              </span>
              <span v-if="c.developerId === id" class="text-muted">Linked</span>
              <button v-else type="button" class="btn shrink-0" @click="link(c.complexId, id)">{{ c.developerId ? 'Replace' : 'Link' }}</button>
            </li>
          </ul>
        </div>
      </template>
      <p v-else-if="id && items" class="text-muted">This developer does not exist.</p>
      <p v-else-if="!id" class="hidden border border-dashed border-ink/40 p-10 text-center text-muted lg:block">Choose a developer, or add one.</p>
    </section>
  </div>
</template>
