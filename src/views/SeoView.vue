<script setup>
import { computed, ref, watch } from 'vue';
import DailyBars from '@/components/DailyBars.vue';
import SearchTable from '@/components/SearchTable.vue';
import { formatDay, formatTime } from '@/lib/applications';
import { consoleLinks, countryName, explainState, KINDS, searchTiles, speedLevel } from '@/lib/seo';
import { api } from '@/services/api';

const SITE = 'https://pinuibinui.app';
const RANGES = [7, 28, 90];
const LEVELS = { urgent: ['!', 'Do now', 'text-tier-d'], improve: ['↑', 'Improve', 'text-tier-c'], wait: ['…', 'Nothing to do', 'text-muted'] };
const range = ref(28);
const data = ref(null);
const error = ref('');

watch(range, async (days) => {
  error.value = '';
  try {
    const found = await api.seo(days);
    if (days === range.value) data.value = found;
  } catch (err) {
    if (days === range.value) error.value = err.message;
  }
}, { immediate: true });

const searches = computed(() => data.value.google?.searches);
const index = computed(() => data.value.index);
const share = computed(() => (index.value.checked ? Math.round((index.value.indexed / index.value.checked) * 100) : 0));
const headline = computed(() => {
  const { advice, connected, googleError } = data.value;
  const urgent = advice.filter((a) => a.level === 'urgent').length;
  if (!connected || googleError) return 'Google\'s figures are missing';
  if (urgent) return urgent === 1 ? 'One thing needs you' : `${urgent} things need you`;
  if (!searches.value.total.impressions) return 'Healthy, but not visible on Google yet';
  return 'Healthy and visible on Google';
});
const visits = computed(() => [
  ['Google', data.value.visits.google], ['Bing', data.value.visits.bing], ['AI assistants (ChatGPT, Claude…)', data.value.visits.assistants],
  ['Other websites', data.value.visits.sites], ['All visits', data.value.visits.all],
]);
const pageLink = (path) => `${SITE}${path}`;
const shortUrl = (url) => url.replace(/^https?:\/\//, '');
</script>

<template>
  <div class="space-y-12">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 class="display text-4xl">SEO</h1>
        <p class="mt-2 max-w-3xl text-sm text-muted">Where pinuibinui.app stands on Google and other search engines, and what to do next.</p>
      </div>
      <div class="flex gap-2" role="group" aria-label="Period">
        <button v-for="r in RANGES" :key="r" type="button" class="btn" :class="{ '!bg-ink !text-paper': r === range }" :aria-pressed="r === range" @click="range = r">{{ r }} days</button>
      </div>
    </header>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <p v-else-if="!data" class="text-sm text-muted">Loading…</p>
    <template v-if="data">
      <section aria-labelledby="todo">
        <h2 id="todo" class="display text-3xl">{{ headline }}</h2>
        <ul v-if="data.advice.length" class="mt-4 divide-y divide-line border-y border-line">
          <li v-for="a in data.advice" :key="a.title" class="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[9rem_1fr]">
            <strong class="text-sm" :class="LEVELS[a.level][2]"><span aria-hidden="true">{{ LEVELS[a.level][0] }}</span> {{ LEVELS[a.level][1] }}</strong>
            <div><p class="font-semibold">{{ a.title }}</p><p class="mt-1 max-w-3xl break-words text-sm">{{ a.text }}</p></div>
          </li>
        </ul>
        <p v-else class="mt-2 text-sm">Nothing to do right now.</p>
      </section>

      <section v-if="searches" aria-labelledby="google">
        <h2 id="google" class="display text-3xl">Google searches</h2>
        <p class="mt-2 text-sm text-muted">{{ formatDay(searches.from) }} to {{ formatDay(searches.to) }}, compared with the {{ data.days }} days before. Google publishes its figures about two days late.</p>
        <dl class="mt-4 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="[label, value, help, moved] in searchTiles(searches)" :key="label" class="bg-sheet p-4">
            <dt class="text-sm font-semibold">{{ label }}</dt>
            <dd class="mt-1 text-3xl font-semibold">{{ value }}</dd>
            <dd v-if="moved" class="mt-1 text-sm font-semibold" :class="{ 'text-tier-a': moved.good === true, 'text-tier-d': moved.good === false }">{{ moved.text }}</dd>
            <dd class="mt-1 text-xs text-muted">{{ help }}</dd>
          </div>
        </dl>
        <p v-if="!searches.total.impressions" class="sheet mt-6 p-4 text-sm">Google has not shown the site in any search during this period. On a new site it usually takes a few weeks. The searches, pages and countries appear here as soon as it does.</p>
        <template v-else>
          <div class="sheet mt-6 grid gap-8 p-4 lg:grid-cols-2">
            <DailyBars :days="searches.days" field="clicks" title="Clicks" />
            <DailyBars :days="searches.days" field="impressions" title="Times shown" />
          </div>
          <div class="mt-6 grid items-start gap-6 xl:grid-cols-2">
            <SearchTable v-if="searches.queries.length" title="What people search" :help="`${searches.queryCount.toLocaleString('en')} searches. Google hides the rarest ones. Move compares the position with the period before.`" first="Search" :rows="searches.queries" trend />
            <SearchTable v-if="searches.pages.length" title="Pages people find" first="Page" :rows="searches.pages" :link-of="pageLink" />
            <SearchTable v-if="data.google.near.length" title="Close to the top" help="Positions 4 to 20: the quickest wins. Complete the page that answers the search and link to it from others." first="Search" :rows="data.google.near" trend />
            <SearchTable v-if="data.google.rarelyClicked.length" title="Well placed, rarely clicked" help="A clearer title and description would bring more clicks." first="Page" :rows="data.google.rarelyClicked" :link-of="pageLink" />
            <SearchTable v-if="searches.countries.length" title="Countries" first="Country" :rows="searches.countries" :name-of="countryName" />
            <SearchTable v-if="searches.devices.length" title="Devices" first="Device" :rows="searches.devices" :name-of="(d) => d[0] + d.slice(1).toLowerCase()" />
          </div>
        </template>
      </section>

      <section aria-labelledby="index">
        <h2 id="index" class="display text-3xl">Pages in Google</h2>
        <p v-if="!index.checked" class="mt-2 text-sm text-muted">The site has {{ index.total.toLocaleString('en') }} pages. None has been checked with Google yet: the check runs every day at 08:00 UTC.</p>
        <template v-else>
          <p class="mt-2 max-w-3xl text-sm">Only pages in Google's index can appear in results. <strong>{{ index.indexed.toLocaleString('en') }} of the {{ index.checked.toLocaleString('en') }} pages checked are in ({{ share }}%).</strong> The site has {{ index.total.toLocaleString('en') }} pages, and a full round takes two to three days.</p>
          <div class="mt-6 grid items-start gap-6 lg:grid-cols-2">
            <div class="sheet p-4 text-sm">
              <h3 class="text-base font-semibold">By kind of page</h3>
              <ul class="mt-3 space-y-4">
                <li v-for="(k, key) in index.kinds" :key="key">
                  <p class="flex justify-between gap-4"><span class="font-semibold">{{ KINDS[key] }}</span><span class="num">{{ k.indexed.toLocaleString('en') }} of {{ k.checked.toLocaleString('en') }}</span></p>
                  <div class="mt-1 h-2 bg-line" aria-hidden="true"><div class="h-full bg-ink" :style="{ width: `${(k.indexed / Math.max(1, k.checked)) * 100}%` }" /></div>
                  <p v-if="k.checked < k.total" class="mt-1 text-muted">{{ (k.total - k.checked).toLocaleString('en') }} not checked yet</p>
                </li>
              </ul>
              <template v-if="data.report?.history.length > 1">
                <h3 class="mt-6 text-base font-semibold">Progress</h3>
                <ul class="mt-2 max-h-48 divide-y divide-line overflow-auto"><li v-for="h in [...data.report.history].reverse()" :key="h.date" class="flex justify-between py-1.5"><span>{{ formatDay(h.date) }}</span><span class="num">{{ h.indexed.toLocaleString('en') }} of {{ h.checked.toLocaleString('en') }} checked</span></li></ul>
              </template>
            </div>
            <div class="sheet p-4 text-sm">
              <h3 class="text-base font-semibold">Why the others are not in</h3>
              <p v-if="!index.states.length" class="mt-2">Every page checked is in Google.</p>
              <ul class="mt-2 divide-y divide-line">
                <li v-for="s in index.states" :key="s.state" class="py-3">
                  <p class="flex justify-between gap-4 font-semibold"><span>{{ s.state }}</span><span class="num">{{ s.total.toLocaleString('en') }}</span></p>
                  <p class="mt-1 text-muted">{{ explainState(s.state) }}</p>
                  <details class="mt-1"><summary>Examples</summary>
                    <ul class="mt-1 space-y-1"><li v-for="e in s.examples" :key="e.url" class="break-all"><a :href="e.url" target="_blank" rel="noopener" class="link">{{ shortUrl(e.url) }}</a><span v-if="e.crawled" class="text-muted"> read {{ formatDay(e.crawled) }}</span><span v-if="e.otherAddress" class="block text-muted">Google shows {{ shortUrl(e.otherAddress) }}</span></li></ul>
                  </details>
                </li>
              </ul>
            </div>
          </div>
        </template>
      </section>

      <section aria-labelledby="speed">
        <h2 id="speed" class="display text-3xl">Speed and quality</h2>
        <p class="mt-2 max-w-3xl text-sm text-muted">Google's own test of one page of each kind, every day. Scores out of 100: 90 or more is good, below 50 is poor. They vary by a few points from one day to the next.</p>
        <p v-if="!data.report?.speed.length" class="mt-4 text-sm">Not measured yet.</p>
        <div v-else class="sheet mt-4 overflow-x-auto p-4">
          <table class="w-full min-w-3xl text-left text-sm">
            <thead><tr class="border-b border-ink"><th v-for="h in ['Page', 'Device', 'Speed', 'Main content visible', 'Blocked', 'Layout shift', 'Accessibility', 'Good practice', 'SEO basics']" :key="h" scope="col" class="py-2 pr-4">{{ h }}</th></tr></thead>
            <tbody class="divide-y divide-line">
              <tr v-for="s in data.report.speed" :key="s.url + s.device">
                <td class="py-2 pr-4"><a :href="s.url" target="_blank" rel="noopener" class="link">{{ KINDS[s.kind] }}</a></td>
                <td class="py-2 pr-4">{{ s.device === 'mobile' ? 'Phone' : 'Computer' }}</td>
                <td class="whitespace-nowrap py-2 pr-4"><strong class="num" :class="speedLevel(s.performance)[2]">{{ s.performance ?? '–' }} <span class="font-sans">{{ speedLevel(s.performance)[1] }}</span></strong></td>
                <td class="num py-2 pr-4">{{ (s.largestPaintMs / 1000).toFixed(1) }} s</td>
                <td class="num py-2 pr-4">{{ s.blockedMs }} ms</td>
                <td class="num py-2 pr-4">{{ s.shift }}</td>
                <td v-for="k in ['accessibility', 'practices', 'seo']" :key="k" class="num py-2 pr-4">{{ s[k] ?? '–' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="health">
        <h2 id="health" class="display text-3xl">Technical health</h2>
        <dl class="mt-4 grid gap-px border border-line bg-line text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div class="bg-sheet p-4">
            <dt class="font-semibold">Daily check of the site</dt>
            <template v-if="data.health">
              <dd class="mt-2 font-semibold" :class="data.health.problems.length ? 'text-tier-d' : 'text-tier-a'">{{ data.health.problems.length ? `! ${data.health.problems.length} to fix` : '✓ No problem' }}</dd>
              <dd class="mt-1 text-muted">{{ formatTime(data.health.at) }}. Each kind of page in both languages: answer, title, description, heading, address and structured data.</dd>
            </template>
            <dd v-else class="mt-2 text-muted">Has not run yet</dd>
          </div>
          <div class="bg-sheet p-4">
            <dt class="font-semibold">Sitemap read by Google</dt>
            <template v-for="m in data.google?.sitemaps ?? []" :key="m.url">
              <dd class="mt-2 font-semibold" :class="m.errors ? 'text-tier-d' : m.readAt ? 'text-tier-a' : 'text-muted'">{{ m.errors ? `! ${m.errors} errors` : m.readAt ? '✓ No error' : 'Not read yet' }}</dd>
              <dd class="mt-1 text-muted">{{ m.pages.toLocaleString('en') }} pages{{ m.readAt ? `, read ${formatTime(m.readAt)}` : '' }}{{ m.warnings ? `, ${m.warnings} warnings` : '' }}</dd>
            </template>
            <dd v-if="!data.google?.sitemaps.length" class="mt-2 text-muted">{{ data.google ? 'None submitted' : 'Needs the Google connection' }}</dd>
          </div>
          <div class="bg-sheet p-4">
            <dt class="font-semibold">New pages sent to Bing</dt>
            <dd class="mt-2 text-muted">{{ data.health?.announcedAt ? `Last time ${formatTime(data.health.announcedAt)}. Done every day for new and changed pages.` : 'Not yet' }}</dd>
          </div>
          <div class="bg-sheet p-4">
            <dt class="font-semibold">Weekly article</dt>
            <dd class="mt-2 text-muted">{{ data.articles?.published ? `Last one ${formatTime(data.articles.published)}` : 'None yet' }}. <RouterLink :to="{ name: 'articles' }" class="link">See all</RouterLink></dd>
          </div>
        </dl>
      </section>

      <section class="grid items-start gap-6 md:grid-cols-2" aria-label="Visits and links">
        <div class="sheet p-4 text-sm">
          <h2 class="text-base font-semibold">Where visits come from</h2>
          <p class="mt-1 text-muted">Counted by our own site, last {{ data.days }} days. It can differ a little from Google's clicks.</p>
          <ul class="mt-2 divide-y divide-line"><li v-for="[name, n] in visits" :key="name" class="flex justify-between gap-4 py-2"><span>{{ name }}</span><span class="num font-semibold">{{ n.toLocaleString('en') }}</span></li></ul>
        </div>
        <div class="sheet p-4 text-sm">
          <h2 class="text-base font-semibold">Websites that link to us</h2>
          <p class="mt-1 text-muted">The ones Google names when we check our pages. The full list is only in Search Console.</p>
          <ul v-if="data.report?.links.length" class="mt-2 max-h-72 divide-y divide-line overflow-auto"><li v-for="l in data.report.links" :key="l.from" class="break-all py-2"><a :href="l.from" target="_blank" rel="noopener noreferrer nofollow" class="link">{{ shortUrl(l.from) }}</a><span class="block text-muted">to {{ shortUrl(l.to) }}</span></li></ul>
          <p v-else class="mt-3">None seen yet.</p>
        </div>
      </section>

      <section aria-labelledby="console">
        <h2 id="console" class="display text-3xl">Only in Search Console</h2>
        <p class="mt-2 text-sm text-muted">Google does not let other tools read these. One click opens the right page.</p>
        <ul class="mt-4 divide-y divide-line border-y border-line">
          <li v-for="[title, text, url] in consoleLinks(data.site)" :key="title" class="grid gap-x-6 gap-y-1 py-3 text-sm sm:grid-cols-[16rem_1fr]"><a :href="url" target="_blank" rel="noopener" class="link justify-self-start font-semibold">{{ title }} ↗</a><span>{{ text }}</span></li>
        </ul>
      </section>
    </template>
  </div>
</template>
