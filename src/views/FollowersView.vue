<script setup>
import { computed, onMounted, ref } from 'vue';
import { mostFollowed } from '@/lib/followers';
import { formatDay, formatTime } from '@/lib/applications';
import { api } from '@/services/api';

const data = ref(null);
const error = ref('');
const term = ref('');
function name(f) {
  if (f.search) return `Apartments: ${f.words.en}`;
  return f.project ? `${f.project.complexNameLatin ?? f.project.complexName}, ${f.project.cityName.en}` : `All of ${f.cityName.en}`;
}

onMounted(async () => {
  try {
    data.value = await api.followers();
  } catch (err) {
    error.value = err.message;
  }
});
const confirmed = computed(() => data.value.items.filter((i) => i.confirmedAt));
const top = computed(() => mostFollowed(confirmed.value).slice(0, 8));
const shown = computed(() => data.value.items.filter((i) => [i.email, ...i.follows.map(name)]
  .some((v) => v.toLowerCase().includes(term.value.trim().toLowerCase()))));
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="display text-4xl">Followers</h1>
      <p class="mt-2 max-w-3xl text-sm text-muted">People who get an email when a project or city changes in the official records, or when an apartment matches their saved search. They agreed to these alerts only, not to other marketing emails.</p>
    </div>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <p v-else-if="!data" class="text-sm text-muted">Loading…</p>
    <template v-else>
      <p v-if="data.lastRun" class="text-sm" :class="{ 'text-tier-d': data.lastRun.failed }">
        Last alert run {{ formatTime(data.lastRun.ranAt) }}: {{ data.lastRun.sent }} sent, {{ data.lastRun.failed }} failed<template v-if="data.lastRun.postponed">, {{ data.lastRun.postponed }} left for the next day</template>.
      </p>
      <p v-else class="text-sm text-muted">Alerts have not run yet.</p>
      <p v-if="!data.items.length" class="text-sm text-muted">Nobody follows anything yet.</p>
      <div v-else class="grid gap-6 lg:grid-cols-[1fr_22rem] lg:items-start">
        <section aria-label="Followers">
          <input v-model="term" type="search" class="input !mt-0" aria-label="Search" placeholder="Email, project, city, criteria" />
          <ul class="mt-3 divide-y divide-line border border-line bg-sheet text-sm">
            <li v-for="i in shown" :key="i.email" class="p-3">
              <p class="flex flex-wrap justify-between gap-x-4"><a :href="`mailto:${i.email}`" class="link font-semibold">{{ i.email }}</a>
                <span class="text-muted">{{ i.locale === 'fr' ? 'French' : 'English' }} · {{ i.confirmedAt ? `since ${formatDay(i.confirmedAt)}` : 'not confirmed yet' }}</span></p>
              <p class="mt-1">{{ i.follows.map(name).join(' · ') }}</p>
            </li>
          </ul>
        </section>
        <section v-if="top.length" class="sheet p-4 text-sm" aria-label="Most followed">
          <h2 class="kicker !text-ink">Most followed</h2>
          <ol class="mt-2 divide-y divide-line">
            <li v-for="[f, count] in top" :key="f.key" class="flex justify-between gap-4 py-2"><span>{{ name(f) }}</span><span class="num font-semibold">{{ count }}</span></li>
          </ol>
        </section>
      </div>
    </template>
  </div>
</template>
