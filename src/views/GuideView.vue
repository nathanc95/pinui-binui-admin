<script setup>
import { onMounted, ref } from 'vue';
import { formatDay, formatTime } from '@/lib/applications';
import { CUSTOMER_FEATURES, DAILY_STEPS, GOOD_TO_KNOW, JOBS, WHATS_NEW } from '@/lib/guide';
import { api } from '@/services/api';

const FLOW = [
  ['Official data', 'Projects and prices are read every day'],
  ['Website', 'Customers search, compare and estimate costs'],
  ['Application', 'A request arrives here and in your inbox'],
  ['Developer', 'You send it to the project\'s developer'],
  ['Answer', 'You answer the investor and close it'],
];
const STATES = { succeeded: ['✓', 'Working', 'text-tier-a'], running: ['…', 'Running now', 'text-muted'], failed: ['!', 'Last run failed', 'text-tier-d'] };
const status = ref(null);
const error = ref('');
const stateOf = (job) => STATES[status.value[job]?.status] ?? ['–', 'Has not run yet', 'text-muted'];

onMounted(async () => {
  try {
    status.value = await api.status();
  } catch (err) {
    error.value = err.message;
  }
});
</script>

<template>
  <div class="max-w-5xl space-y-12">
    <header>
      <h1 class="display text-4xl">How it works</h1>
      <p class="mt-2 max-w-3xl text-muted">Pinui-Binui shows investors the official urban renewal projects in Israel and brings their requests to your team.</p>
      <ol class="mt-6 grid gap-px border border-line bg-line sm:grid-cols-5">
        <li v-for="([title, text], i) in FLOW" :key="title" class="bg-sheet p-4">
          <span class="num text-sm text-muted">{{ i + 1 }}</span>
          <p class="font-semibold">{{ title }}</p>
          <p class="mt-1 text-sm text-muted">{{ text }}</p>
        </li>
      </ol>
    </header>

    <section aria-labelledby="daily">
      <h2 id="daily" class="display text-3xl">What you do</h2>
      <ol class="mt-4 divide-y divide-line border-y border-line">
        <li v-for="([title, text, to], i) in DAILY_STEPS" :key="title" class="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[16rem_1fr]">
          <p class="font-semibold"><span class="num mr-2 text-muted">{{ i + 1 }}</span><RouterLink :to="{ name: to }" class="link">{{ title }}</RouterLink></p>
          <p class="text-sm">{{ text }}</p>
        </li>
      </ol>
    </section>

    <section aria-labelledby="auto">
      <h2 id="auto" class="display text-3xl">What runs by itself</h2>
      <p class="mt-2 text-sm text-muted">Hours are UTC: add 2 hours for Israel in winter and 3 in summer.</p>
      <p v-if="error" role="alert" class="notice-error mt-4">{{ error }}</p>
      <ul class="mt-4 grid gap-4 md:grid-cols-2">
        <li v-for="[key, title, when, text, fallback] in JOBS" :key="key" class="sheet p-4 text-sm">
          <h3 class="text-base font-semibold">{{ title }}</h3>
          <p class="text-muted">{{ when }}</p>
          <p class="mt-2">{{ text }} {{ fallback && `If it fails: ${fallback[0].toLowerCase()}${fallback.slice(1)}` }}</p>
          <p v-if="status" class="mt-3 border-t border-line pt-3">
            <strong :class="stateOf(key)[2]"><span aria-hidden="true">{{ stateOf(key)[0] }}</span> {{ stateOf(key)[1] }}</strong>
            <span v-if="status[key]?.at" class="block text-muted">{{ formatTime(status[key].at) }}</span>
            <span v-if="key === 'sync' && status.sync?.total" class="block text-muted">{{ status.sync.total }} projects in the list</span>
            <span v-if="key === 'prices' && status.prices?.from" class="block text-muted">Prices of {{ status.prices.from }} to {{ status.prices.to }}</span>
            <span v-if="key === 'rates' && status.rates?.asOf" class="block text-muted">€1 = ₪{{ status.rates.nisPerEur }}, $1 = ₪{{ status.rates.nisPerUsd }} (rate of {{ formatDay(status.rates.asOf) }})</span>
            <span v-if="key === 'articles' && status.articles?.published" class="block text-muted">Last article {{ formatTime(status.articles.published) }}</span>
            <span v-if="key === 'seo' && status.seo?.pages" class="block text-muted">{{ status.seo.pages }} pages in the sitemap</span>
            <span v-if="key === 'listings' && status.listings?.shown" class="block text-muted">{{ status.listings.shown }} apartments for sale{{ status.listings.waiting ? `, ${status.listings.waiting} pages still to read` : '' }}</span>
            <span v-if="['articles', 'seo', 'report', 'listings'].includes(key) && status[key]?.error" class="block text-tier-d">{{ status[key].error }}</span>
            <span v-if="key === 'alerts' && status.alerts" class="block text-muted">{{ status.alerts.sent }} emails sent</span>
          </p>
        </li>
      </ul>
    </section>

    <section aria-labelledby="features">
      <h2 id="features" class="display text-3xl">What customers can do</h2>
      <ul class="mt-4 divide-y divide-line border-y border-line">
        <li v-for="[title, text, url, creates] in CUSTOMER_FEATURES" :key="title" class="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[16rem_1fr]">
          <p class="font-semibold"><a v-if="url" :href="url" target="_blank" rel="noopener" class="link">{{ title }}</a><template v-else>{{ title }}</template></p>
          <p class="text-sm">{{ text }}<span v-if="creates" class="mt-1 block font-semibold">You get: {{ creates[0].toLowerCase() + creates.slice(1) }}.</span></p>
        </li>
      </ul>
    </section>

    <section aria-labelledby="know">
      <h2 id="know" class="display text-3xl">Good to know</h2>
      <dl class="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-2">
        <div v-for="[title, text] in GOOD_TO_KNOW" :key="title"><dt class="font-semibold">{{ title }}</dt><dd class="mt-1 text-sm">{{ text }}</dd></div>
      </dl>
    </section>

    <section aria-labelledby="new">
      <h2 id="new" class="display text-3xl">What's new</h2>
      <ul class="mt-4 divide-y divide-line border-y border-line text-sm">
        <li v-for="[date, text] in WHATS_NEW" :key="text" class="grid gap-x-6 py-3 sm:grid-cols-[16rem_1fr]"><time :datetime="date" class="text-muted">{{ formatDay(date) }}</time><span>{{ text }}</span></li>
      </ul>
    </section>
  </div>
</template>
