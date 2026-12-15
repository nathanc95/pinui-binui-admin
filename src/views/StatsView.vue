<script setup>
import { computed, ref, watch } from 'vue';
import DailyChart from '@/components/DailyChart.vue';
import { formatDay } from '@/lib/applications';
import { nameOf, totals } from '@/lib/stats';
import { api } from '@/services/api';

const RANGES = [7, 30, 90];
const range = ref(30);
const data = ref(null);
const error = ref('');

watch(range, async (days) => {
  error.value = '';
  try {
    const found = await api.stats(days);
    if (days === range.value) data.value = found;
  } catch (err) {
    if (days === range.value) error.value = err.message;
  }
}, { immediate: true });

const total = computed(() => totals(data.value.days));
const tiles = computed(() => [
  ['Visits', total.value.visits, 'Times someone arrived on the website'],
  ['Pages seen', total.value.views, 'All pages opened during those visits'],
  ['Requests', total.value.requests, 'Information, service and cost estimate requests'],
  ['New followers', total.value.followers, 'People who confirmed email alerts'],
  ['Requests per visit', total.value.conversion, 'Requests divided by visits'],
]);
const lists = computed(() => [
  ['Most viewed projects', 'Views', data.value.projects.map(({ project: p, total: n }) => [`${p.complexNameLatin ?? p.complexName}, ${p.cityName.en}`, n])],
  ...[['pages', 'Pages', 'Views'], ['sources', 'Where visits come from', 'Visits'], ['countries', 'Countries', 'Visits'], ['languages', 'Languages', 'Visits']]
    .map(([key, title, unit]) => [title, unit, data.value[key].map((r) => [nameOf[key](r.name), r.total])]),
].filter(([, , rows]) => rows.length));
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="display text-4xl">Statistics</h1>
      <p class="mt-2 max-w-3xl text-sm text-muted">What happens on pinuibinui.app. Only daily totals are kept, with no cookies and nothing about individual visitors, so a person who comes back counts as a new visit. Search engine robots and admins are left out.</p>
    </div>
    <div class="flex gap-2" role="group" aria-label="Period">
      <button v-for="r in RANGES" :key="r" type="button" class="btn" :class="{ '!bg-ink !text-paper': r === range }" :aria-pressed="r === range" @click="range = r">{{ r }} days</button>
    </div>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <p v-else-if="!data" class="text-sm text-muted">Loading…</p>
    <template v-else>
      <dl class="grid gap-px border border-line bg-line sm:grid-cols-3 lg:grid-cols-5">
        <div v-for="[label, value, help] in tiles" :key="label" class="bg-sheet p-4">
          <dt class="text-sm font-semibold">{{ label }}</dt>
          <dd class="mt-1 text-3xl font-semibold">{{ value.toLocaleString('en') }}</dd>
          <dd class="mt-1 text-xs text-muted">{{ help }}</dd>
        </div>
      </dl>
      <section class="sheet p-4" aria-label="Visits per day">
        <h2 class="font-semibold">Visits per day</h2>
        <p v-if="!total.visits" class="mt-2 text-sm text-muted">No visits counted in this period yet.</p>
        <template v-else>
          <DailyChart :days="data.days" />
          <details class="mt-4 text-sm">
            <summary class="cursor-pointer font-semibold">Show as a table</summary>
            <div class="mt-2 max-h-80 overflow-auto">
              <table class="w-full text-left">
                <thead><tr><th v-for="h in ['Day', 'Visits', 'Pages seen', 'Requests', 'New followers']" :key="h" scope="col" class="py-1 pr-4">{{ h }}</th></tr></thead>
                <tbody class="divide-y divide-line">
                  <tr v-for="d in [...data.days].reverse()" :key="d.date"><td class="py-1 pr-4">{{ formatDay(d.date) }}</td><td v-for="k in ['visits', 'views', 'requests', 'followers']" :key="k" class="num">{{ d[k] }}</td></tr>
                </tbody>
              </table>
            </div>
          </details>
        </template>
      </section>
      <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <section v-for="[title, unit, rows] in lists" :key="title" class="sheet p-4 text-sm" :aria-label="title">
          <h2 class="flex justify-between gap-4 font-semibold"><span>{{ title }}</span><span class="font-normal text-muted">{{ unit }}</span></h2>
          <ol class="mt-2 divide-y divide-line">
            <li v-for="[name, n] in rows" :key="name" class="flex justify-between gap-4 py-2"><span>{{ name }}</span><span class="num font-semibold">{{ n.toLocaleString('en') }}</span></li>
          </ol>
        </section>
      </div>
    </template>
  </div>
</template>
