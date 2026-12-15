<script setup>
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import GoogleButton from '@/components/GoogleButton.vue';
import { api } from '@/services/api';
import { signIn } from '@/services/session';

const route = useRoute();
const router = useRouter();
const hasGoogle = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);
const error = ref('');

async function enter(request) {
  error.value = '';
  try {
    await signIn(request);
    const target = route.query.redirect;
    // Only ever follow paths inside this app.
    await router.replace(typeof target === 'string' && /^\/(?![/\\])/.test(target) ? target : '/applications');
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <div class="sheet mx-auto mt-10 max-w-md space-y-5 p-6">
    <h1 class="display text-4xl">Team sign in</h1>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <GoogleButton v-if="hasGoogle" @credential="(credential) => enter(api.google(credential))" @unavailable="error = 'Google sign-in could not load. Check your connection or ad blocker, then reload.'" />
    <p v-else class="notice-error">Google sign-in is not configured for this site.</p>
    <p class="help">Only approved Google accounts can sign in.</p>
  </div>
</template>
