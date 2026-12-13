<script setup>
import { computed, onMounted, ref } from 'vue';
import { formatTime } from '@/lib/applications';
import { api } from '@/services/api';

const users = ref(null);
const applications = ref([]);
const term = ref('');
const error = ref('');
const busy = ref('');

onMounted(async () => {
  try {
    const [people, requests] = await Promise.all([api.users(), api.applications()]);
    users.value = people.items;
    applications.value = requests.items;
  } catch (err) {
    error.value = err.message;
  }
});
const shown = computed(() => (users.value ?? []).filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(term.value.trim().toLowerCase())));
const openCount = (email) => applications.value.filter((a) => a.email === email && a.status !== 'closed').length;

async function toggle(user) {
  busy.value = user.email;
  error.value = '';
  try {
    Object.assign(user, await api.setMembership(user.email, !user.isMember));
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = '';
  }
}
</script>

<template>
  <div class="space-y-4">
    <h1 class="display text-4xl">Users</h1>
    <input v-model="term" type="search" class="input max-w-md" aria-label="Search" placeholder="Name or email" />
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <p v-if="!users && !error" class="text-sm text-muted">Loading…</p>
    <div v-else-if="users" class="overflow-x-auto border-t-2 border-rule bg-sheet">
      <table class="w-full min-w-[44rem] text-left text-sm">
        <thead class="border-b border-ink"><tr>
          <th v-for="c in ['User', 'Last seen', 'Open applications', 'Access']" :key="c" scope="col" class="kicker px-4 py-3">{{ c }}</th><th />
        </tr></thead>
        <tbody class="divide-y divide-line">
          <tr v-for="u in shown" :key="u.email">
            <td class="px-4 py-3"><span class="font-semibold">{{ u.name }}</span><span class="block text-muted">{{ u.email }}</span></td>
            <td class="px-4 py-3">{{ u.lastSeenAt ? formatTime(u.lastSeenAt) : '–' }}</td>
            <td class="num px-4 py-3">{{ openCount(u.email) }}</td>
            <td class="px-4 py-3">{{ u.isAdmin ? 'Admin' : u.isMember ? 'Member' : 'Free' }}</td>
            <td class="px-4 py-3 text-right">
              <button v-if="!u.isAdmin" type="button" class="btn" :disabled="busy === u.email" @click="toggle(u)">{{ u.isMember ? 'Remove membership' : 'Grant membership' }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
