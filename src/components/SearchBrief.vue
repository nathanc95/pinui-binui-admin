<script setup>
import { TIMELINES } from '@/lib/applications';

// What the customer is looking for, what matches today and where else to look.
defineProps({ brief: { type: Object, required: true }, timeline: { type: String, default: null } });
const SITES = { yad2: 'Yad2', madlan: 'Madlan', onmap: 'OnMap' };
const nis = (n) => `₪${n.toLocaleString('en-US')}`;
</script>

<template>
  <section class="sheet space-y-3 p-4 text-sm">
    <h3 class="kicker !text-ink">What they want</h3>
    <p class="border-l-4 border-mark pl-3 text-base font-semibold">{{ brief.criteria }}</p>
    <p>Wants to buy: <strong>{{ TIMELINES[timeline] ?? 'not said' }}</strong></p>
    <div class="border-t border-line pt-3">
      <p><strong>{{ brief.total }}</strong> {{ brief.total === 1 ? 'apartment matches' : 'apartments match' }} today. <a :href="brief.url" target="_blank" rel="noopener" class="link">Open the search ↗</a></p>
      <ul v-if="brief.items.length" class="mt-2 space-y-1">
        <li v-for="l in brief.items" :key="l.listingId"><a :href="l.url" target="_blank" rel="noopener" class="link">{{ nis(l.priceNis) }}</a> · {{ [l.rooms && `${l.rooms} rooms`, l.sqm && `${l.sqm} m²`, l.address, l.cityName.en].filter(Boolean).join(' · ') }}</li>
      </ul>
      <p v-if="brief.relax.length" class="mt-2 text-muted">More if they give up one point: {{ brief.relax.map((r) => `${r.criterion} (+${r.more})`).join(' · ') }}</p>
    </div>
    <div class="border-t border-line pt-3">
      <p>Same search, already filled in:</p>
      <ul class="mt-1 space-y-1">
        <li v-for="s in brief.elsewhere.filter((e) => e.links.length)" :key="s.site">
          <strong>{{ SITES[s.site] }}</strong><template v-for="l in s.links" :key="l.url"> · <a :href="l.url" target="_blank" rel="noopener" class="link">{{ l.city?.en ?? 'All Israel' }} ↗</a></template>
          <span v-if="s.unsupported.length" class="text-muted"> (set there: {{ s.unsupported.join(', ') }})</span>
        </li>
      </ul>
    </div>
  </section>
</template>
