<script setup>
import { onMounted, ref } from 'vue';
import { formatDay, formatTime } from '@/lib/applications';
import { api } from '@/services/api';

const SITE = 'https://pinuibinui.app';
const KINDS = { guide: 'General guide', city: 'City', budget: 'Budget', report: 'Monthly report' };
const items = ref(null);
const job = ref(null);
const error = ref('');
const saving = ref('');

async function load() {
  try {
    const [list, status] = await Promise.all([api.articles(), api.status()]);
    items.value = list.items;
    job.value = status.articles;
  } catch (err) {
    error.value = err.message;
  }
}
onMounted(load);

async function toggle(article) {
  error.value = '';
  saving.value = article.slug;
  try {
    await api.hideArticle(article.slug, article.status !== 'hidden');
    await load();
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = '';
  }
}
</script>

<template>
  <div class="max-w-5xl space-y-6">
    <div>
      <h1 class="display text-4xl">Articles</h1>
      <p class="mt-2 max-w-3xl text-sm text-muted">One article a week is written, checked and published by itself, in English and French. You get an email each time. Hide an article if something looks wrong: it leaves the website within about 10 minutes, and you can show it again.</p>
    </div>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <p v-if="!items && !error" class="text-sm text-muted">Loading…</p>
    <template v-if="items">
      <p v-if="job?.status === 'failed'" class="notice-error">Last attempt failed ({{ formatTime(job.at) }}). Nothing was published, and it tries another subject the next day. {{ job.error }}</p>
      <p v-else-if="job?.published" class="text-sm">Last automatic article: {{ formatTime(job.published) }}.</p>
      <p v-else class="text-sm text-muted">No automatic article yet.</p>
      <ul class="divide-y divide-line border border-line bg-sheet text-sm">
        <li v-for="a in items" :key="a.slug" class="flex flex-wrap items-start justify-between gap-4 p-4" :class="{ 'opacity-70': a.status === 'hidden' }">
          <div class="min-w-0 flex-1 basis-80">
            <p class="font-semibold">{{ a.en.title }}</p>
            <p class="mt-1 text-muted">{{ KINDS[a.kind] ?? a.kind }} · {{ a.automatic ? 'automatic' : 'written once' }} · {{ formatDay(a.updatedAt) }}<strong v-if="a.status === 'hidden'" class="text-tier-d"> · Hidden</strong></p>
            <p v-if="a.status !== 'hidden'" class="mt-1 flex gap-4">
              <a :href="`${SITE}/blog/${a.slug}`" target="_blank" rel="noopener" class="link">Read in English</a>
              <a :href="`${SITE}/fr/blog/${a.slug}`" target="_blank" rel="noopener" class="link">Read in French</a>
            </p>
          </div>
          <button type="button" class="btn" :disabled="saving === a.slug" @click="toggle(a)">{{ a.status === 'hidden' ? 'Show' : 'Hide' }}</button>
        </li>
      </ul>
    </template>
  </div>
</template>
