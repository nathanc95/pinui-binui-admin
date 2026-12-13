<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { api } from '@/services/api';

const props = defineProps({ application: { type: Object, required: true } });
const emit = defineEmits(['sent', 'failed']);
const note = ref('');
const mail = ref(null);
const error = ref('');
const busy = ref(false);
let timer;
let latest = 0;

/** The server writes the email, so this is exactly what will be sent. */
async function preview() {
  const ticket = ++latest;
  try {
    const result = await api.previewEmail(props.application.leadId, note.value);
    if (ticket === latest) mail.value = result;
  } catch (err) {
    if (ticket === latest) error.value = err.message;
  }
}
onMounted(preview);
watch(note, () => { clearTimeout(timer); timer = setTimeout(preview, 400); });
onUnmounted(() => clearTimeout(timer));

async function send() {
  busy.value = true;
  error.value = '';
  try {
    await api.sendApplication(props.application.leadId, {
      to: mail.value.to, note: note.value, resend: Boolean(props.application.sentAt),
    });
    emit('sent');
  } catch (err) {
    error.value = err.message;
    emit('failed'); // the attempt is in the history
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <form class="space-y-3" @submit.prevent="send">
    <p v-if="!application.shareConsentAt" class="border-l-4 border-mark bg-mark-soft px-3 py-2 text-sm">
      The investor has not agreed to share their details, so this email leaves out their name, contact details and message.
    </p>
    <label class="field">Note to the developer (optional)
      <textarea v-model="note" rows="2" maxlength="4000" class="input" dir="auto" placeholder="For example: budget, number of rooms, questions to answer" />
    </label>
    <div v-if="mail" class="border border-line bg-paper p-4 text-sm">
      <p><span class="text-muted">To</span> {{ mail.to }}</p>
      <p><span class="text-muted">Subject</span> <bdi>{{ mail.subject }}</bdi></p>
      <p class="mt-3 max-h-72 overflow-y-auto whitespace-pre-wrap border-t border-line pt-3" :dir="mail.language === 'he' ? 'rtl' : 'ltr'">{{ mail.text }}</p>
    </div>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <button type="submit" class="btn btn-primary" :disabled="busy || !mail">{{ busy ? 'Sending…' : `Send to ${mail?.to ?? 'developer'}` }}</button>
  </form>
</template>
