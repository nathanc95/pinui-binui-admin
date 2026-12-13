<script setup>
import { computed, onMounted, ref } from 'vue';
import DeveloperForm from '@/components/DeveloperForm.vue';
import { researchLinks } from '@/lib/applications';
import { api } from '@/services/api';

// With a project it also offers research links; without one it just adds to the directory.
defineProps({ project: { type: Object, default: null }, suggestions: { type: Array, default: () => [] } });
const emit = defineEmits(['select']);
const directory = ref([]);
const term = ref('');
const searched = ref('');
const contractors = ref(null);
const error = ref('');
const busy = ref(false);
const manual = ref(false);

onMounted(async () => {
  try {
    directory.value = (await api.developers()).items;
  } catch (err) {
    error.value = err.message;
  }
});

const known = computed(() => (searched.value
  ? directory.value.filter((d) => `${d.name} ${d.contactName} ${d.email}`.toLowerCase().includes(searched.value.toLowerCase()))
  : []));

async function run(task) {
  busy.value = true;
  error.value = '';
  try {
    await task();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
const search = () => run(async () => {
  searched.value = term.value.trim();
  contractors.value = null;
  contractors.value = (await api.contractors(searched.value)).items;
});
const useContractor = (c) => run(async () => {
  const existing = directory.value.find((d) => d.contractorNo === c.contractorNo);
  emit('select', existing ?? await api.createDeveloper({ name: c.name, email: c.email, phone: c.phone, contractorNo: c.contractorNo }));
});
</script>

<template>
  <div class="space-y-5 text-sm">
    <div v-if="suggestions.length">
      <h3 class="kicker !text-ink">Already working in this city</h3>
      <ul class="mt-2 divide-y divide-line border border-line">
        <li v-for="d in suggestions" :key="d.developerId" class="flex items-center justify-between gap-3 p-3">
          <span class="min-w-0"><bdi class="font-semibold">{{ d.name }}</bdi><span class="block truncate text-muted">{{ d.email || d.phone }}</span></span>
          <button type="button" class="btn shrink-0" @click="emit('select', d)">Use</button>
        </li>
      </ul>
    </div>

    <div v-if="project">
      <h3 class="kicker !text-ink">1. Find out who is building it</h3>
      <p class="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        <a v-for="[label, url] in researchLinks(project)" :key="url" :href="url" target="_blank" rel="noopener noreferrer" class="link">{{ label }} ↗</a>
      </p>
    </div>

    <div>
      <h3 class="kicker !text-ink">{{ project ? '2. Get their contact details' : 'Search by company name' }}</h3>
      <form class="mt-2 flex gap-2" @submit.prevent="search">
        <input v-model="term" type="search" class="input !mt-0" dir="auto" required minlength="2" aria-label="Company name" placeholder="Company name in Hebrew, e.g. אזורים" />
        <button type="submit" class="btn btn-primary" :disabled="busy">Search</button>
      </form>
      <p class="help mt-1">Searches your directory and the government register of licensed contractors. Check that the company is really the developer: some register entries are subcontractors.</p>
      <p v-if="error" role="alert" class="notice-error mt-2">{{ error }}</p>
      <ul v-if="known.length || contractors?.length" class="mt-2 max-h-80 divide-y divide-line overflow-y-auto border border-line">
        <li v-for="d in known" :key="d.developerId" class="flex items-center justify-between gap-3 bg-mark-soft p-3">
          <span class="min-w-0"><bdi class="font-semibold">{{ d.name }}</bdi> · your directory<span class="block truncate text-muted">{{ d.email || d.phone }}</span></span>
          <button type="button" class="btn shrink-0" :disabled="busy" @click="emit('select', d)">Use</button>
        </li>
        <li v-for="c in contractors" :key="c.contractorNo" class="flex items-center justify-between gap-3 p-3">
          <span class="min-w-0">
            <bdi class="font-semibold">{{ c.name }}</bdi> · <bdi>{{ c.city }}</bdi>
            <span class="block truncate text-muted">{{ [c.email, c.phone].filter(Boolean).join(' · ') || 'No contact details' }}</span>
          </span>
          <button type="button" class="btn shrink-0" :disabled="busy" @click="useContractor(c)">Use</button>
        </li>
      </ul>
      <p v-else-if="contractors" class="mt-2 text-muted">No company found. Try one distinctive word of the name, or enter the contact by hand.</p>
    </div>

    <div>
      <button type="button" class="link" @click="manual = !manual">{{ manual ? 'Cancel' : 'Enter the contact by hand' }}</button>
      <DeveloperForm v-if="manual" class="mt-3" @saved="(d) => emit('select', d)" />
    </div>
  </div>
</template>
