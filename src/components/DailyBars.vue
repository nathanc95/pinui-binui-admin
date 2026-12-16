<script setup>
import { computed, ref } from 'vue';
import { formatDay } from '@/lib/applications';
import { ticks } from '@/lib/stats';

// One measure, one column per day.
const props = defineProps({ days: { type: Array, required: true }, field: { type: String, required: true }, title: { type: String, required: true } });
const active = ref(null);
const scale = computed(() => ticks(Math.max(1, ...props.days.map((d) => d[props.field]))));
const top = computed(() => scale.value.at(-1));
const short = (date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(date));
const day = computed(() => props.days[active.value]);
const text = (d) => `${formatDay(d.date)}: ${d[props.field].toLocaleString('en')}`;
</script>

<template>
  <figure class="min-w-0">
    <figcaption class="flex flex-wrap justify-between gap-x-4 text-sm"><span class="font-semibold">{{ title }}</span><span class="num text-muted" aria-hidden="true">{{ day ? text(day) : '' }}&nbsp;</span></figcaption>
    <div class="pl-12 pt-4">
      <div class="relative h-40" @pointerleave="active = null">
        <div v-for="t in scale" :key="t" class="absolute inset-x-0 border-t border-line" :class="{ '!border-ink': t === 0 }" :style="{ bottom: `${(t / top) * 100}%` }">
          <span class="num absolute -left-12 w-10 -translate-y-1/2 text-right text-xs text-muted">{{ t.toLocaleString('en') }}</span>
        </div>
        <div class="absolute inset-0 flex" role="group" :aria-label="`${title} per day`">
          <div
            v-for="(d, i) in days" :key="d.date" tabindex="0" role="img" :aria-label="text(d)"
            class="flex h-full min-w-0 flex-1 items-end justify-center px-px outline-none"
            @pointerenter="active = i" @focus="active = i" @blur="active = null"
          >
            <span class="block w-full max-w-6 rounded-t-[4px]" :class="active === i ? 'bg-mark ring-1 ring-ink' : 'bg-ink'" :style="{ height: `${(d[field] / top) * 100}%` }" />
          </div>
        </div>
      </div>
      <div class="num mt-2 flex justify-between text-xs text-muted" aria-hidden="true"><span>{{ short(days[0].date) }}</span><span>{{ short(days.at(-1).date) }}</span></div>
    </div>
  </figure>
</template>
