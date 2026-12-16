<script setup>
import { resultRow } from '@/lib/seo';

// Searches, pages or countries with Google's four figures.
defineProps({
  title: { type: String, required: true }, help: { type: String, default: '' }, first: { type: String, required: true },
  rows: { type: Array, required: true }, nameOf: { type: Function, default: (key) => key }, linkOf: { type: Function, default: null },
  trend: { type: Boolean, default: false },
});
const moved = (r) => (r.before == null ? 'new' : Math.abs(r.before - r.position) < 0.5 ? '=' : `${r.before > r.position ? '▲' : '▼'} ${Math.abs(r.before - r.position).toFixed(0)}`);
</script>

<template>
  <section class="sheet min-w-0 p-4 text-sm" :aria-label="title">
    <h3 class="text-base font-semibold">{{ title }}</h3>
    <p v-if="help" class="mt-1 text-muted">{{ help }}</p>
    <div class="mt-3 max-h-96 overflow-auto">
      <table class="w-full text-left">
        <thead class="sticky top-0 bg-sheet"><tr class="border-b border-ink">
          <th scope="col" class="py-2 pr-4">{{ first }}</th>
          <th v-for="h in ['Clicks', 'Shown', 'Click rate', 'Position', ...(trend ? ['Move'] : [])]" :key="h" scope="col" class="whitespace-nowrap py-2 pl-4 text-right">{{ h }}</th>
        </tr></thead>
        <tbody class="divide-y divide-line">
          <tr v-for="r in rows" :key="r.key">
            <td class="min-w-40 break-words py-2 pr-4"><a v-if="linkOf" :href="linkOf(r.key)" target="_blank" rel="noopener" class="link break-all">{{ nameOf(r.key) }}</a><template v-else>{{ nameOf(r.key) }}</template></td>
            <td v-for="(cell, i) in resultRow(r)" :key="i" class="num whitespace-nowrap py-2 pl-4 text-right">{{ cell }}</td>
            <td v-if="trend" class="num whitespace-nowrap py-2 pl-4 text-right">{{ moved(r) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
