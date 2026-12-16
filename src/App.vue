<script setup>
import { useRouter } from 'vue-router';
import { session, signOut } from '@/services/session';

const router = useRouter();
const LINKS = [
  ['applications', 'Applications'], ['developers', 'Developers'], ['followers', 'Followers'], ['users', 'Users'],
  ['articles', 'Articles'], ['stats', 'Statistics'], ['seo', 'SEO'], ['guide', 'How it works'],
];

function leave() {
  signOut();
  router.push({ name: 'login' });
}
</script>

<template>
  <div class="min-h-screen">
    <header class="console">
      <div class="mx-auto flex max-w-[90rem] flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <RouterLink to="/applications" class="flex items-center gap-3">
          <img src="/favicon.svg" alt="" class="size-8" />
          <span class="display text-2xl">Pinui-Binui <span class="text-mark">Admin</span></span>
        </RouterLink>
        <nav v-if="session.user" class="flex flex-1 flex-wrap items-center gap-1 font-mono text-xs font-semibold uppercase tracking-[0.1em]">
          <RouterLink
            v-for="[name, label] in LINKS" :key="name" :to="{ name }"
            class="px-3 py-2 text-paper/70 hover:text-paper" active-class="!bg-mark !text-ink"
          >{{ label }}</RouterLink>
          <button type="button" class="ml-auto px-3 py-2 text-paper/70 hover:text-paper" :title="session.user.email" @click="leave">Sign out</button>
        </nav>
      </div>
    </header>
    <main class="mx-auto max-w-[90rem] px-4 py-6 sm:px-6"><RouterView /></main>
  </div>
</template>
