<script setup>
import { onMounted, ref } from 'vue';

const emit = defineEmits(['credential', 'unavailable']);
const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const target = ref(null);

const loadScript = () => new Promise((resolve, reject) => {
  if (window.google?.accounts?.id) return resolve();
  const script = document.createElement('script');
  script.src = 'https://accounts.google.com/gsi/client';
  script.onload = resolve;
  script.onerror = reject;
  return document.head.append(script);
});

onMounted(async () => {
  if (!clientId) return;
  try {
    await loadScript();
  } catch {
    emit('unavailable'); // blocked by the browser or offline
    return;
  }
  window.google.accounts.id.initialize({ client_id: clientId, callback: ({ credential }) => emit('credential', credential) });
  if (target.value) window.google.accounts.id.renderButton(target.value, { theme: 'outline', size: 'large', width: 320 });
});
</script>

<template>
  <div v-if="clientId" ref="target" class="flex min-h-11 justify-center" />
</template>
