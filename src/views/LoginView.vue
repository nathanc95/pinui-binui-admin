<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import GoogleButton from '@/components/GoogleButton.vue';
import { api } from '@/services/api';
import { signIn } from '@/services/session';

const route = useRoute();
const router = useRouter();
const hasGoogle = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
const form = reactive({ email: '', password: '' });
const busy = ref(false);
const error = ref('');

async function enter(request) {
  busy.value = true;
  error.value = '';
  try {
    await signIn(request);
    const target = route.query.redirect;
    // Only ever follow paths inside this app.
    await router.replace(typeof target === 'string' && /^\/(?![/\\])/.test(target) ? target : '/applications');
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="sheet mx-auto mt-10 max-w-md space-y-5 p-6">
    <h1 class="display text-4xl">Team sign in</h1>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <GoogleButton v-if="hasGoogle" @credential="(credential) => enter(api.google(credential))" />
    <form class="space-y-4" @submit.prevent="enter(api.login(form.email, form.password))">
      <label class="field">Email<input v-model="form.email" type="email" autocomplete="email" required class="input" /></label>
      <label class="field">Password<input v-model="form.password" type="password" autocomplete="current-password" required class="input" /></label>
      <button type="submit" class="btn btn-primary w-full" :disabled="busy">Sign in</button>
    </form>
    <p class="help">Same account as the investor site. An administrator must be approved first.</p>
  </div>
</template>
