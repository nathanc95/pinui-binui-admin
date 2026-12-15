<script setup>
import { computed, ref } from 'vue';
import { formatDay } from '@/lib/applications';
import { ticks } from '@/lib/stats';

// One column per day: visits only. The other numbers of the day are in the tooltip and in the table.
const props = defineProps({ days: { type: Array, required: true } });
const active = ref(null);
const scale = computed(() => ticks(Math.max(1, ...props.days.map((d) => d.visits))));
const top = computed(() => scale.value.at(-1));
const short = (date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date));
const day = computed(() => props.days[active.value]);
const place = computed(() => {
  const x = ((active.value + 0.5) / props.days.length) * 100;
  return x > 50 ? { right: `${100 - x}%` } : { left: `${x}%` };
});
const label = (d) => `${formatDay(d.date)}: ${d.visits} visits, ${d.views} pages seen, ${d.requests} requests, ${d.followers} new followers`;
</script>

<template>
  <div class="pl-10 pt-3">
    <div class="relative h-56" @pointerleave="active = null">
      <div v-for="t in scale" :key="t" class="absolute inset-x-0 border-t border-line" :class="{ '!border-ink': t === 0 }" :style="{ bottom: `${(t / top) * 100}%` }">
        <span class="num absolute -left-10 w-8 -translate-y-1/2 text-right text-xs text-muted">{{ t.toLocaleString('en') }}</span>
      </div>
      <div class="absolute inset-0 flex" role="group" aria-label="Visits per day">
        <div
          v-for="(d, i) in days" :key="d.date" tabindex="0" role="img" :aria-label="label(d)"
          class="flex h-full min-w-0 flex-1 items-end justify-center px-px outline-none"
          @pointerenter="active = i" @focus="active = i" @blur="active = null"
        >
          <span
            class="block w-full max-w-6 rounded-t-[4px]" :class="active === i ? 'bg-mark ring-1 ring-ink' : 'bg-ink'"
            :style="{ height: `${(d.visits / top) * 100}%` }"
          />
        </div>
      </div>
      <div v-if="day" class="pointer-events-none absolute top-0 z-10 mx-3 w-44 border border-ink bg-sheet p-3 text-sm" :style="place">
        <p class="text-xs text-muted">{{ formatDay(day.date) }}</p>
        <p><strong class="num">{{ day.visits }}</strong> visits</p>
        <p><strong class="num">{{ day.views }}</strong> pages seen</p>
        <p><strong class="num">{{ day.requests }}</strong> requests</p>
        <p><strong class="num">{{ day.followers }}</strong> new followers</p>
      </div>
    </div>
    <div class="num mt-2 flex justify-between text-xs text-muted" aria-hidden="true">
      <span>{{ short(days[0].date) }}</span><span>{{ short(days[Math.floor(days.length / 2)].date) }}</span><span>{{ short(days.at(-1).date) }}</span>
    </div>
  </div>
</template>
