<script setup>
import { reactive, ref, watch } from 'vue';
import { api } from '@/services/api';

const props = defineProps({ developer: { type: Object, default: null } });
const emit = defineEmits(['saved']);
const TEXT = [
  ['name', 'Company', 'text'], ['contactName', 'Contact person', 'text'], ['email', 'Email', 'email'],
  ['phone', 'Phone', 'tel'], ['website', 'Website', 'url'],
];
const form = reactive({
  ...Object.fromEntries([...TEXT.map(([key]) => key), 'notes'].map((key) => [key, props.developer?.[key] ?? ''])),
  language: props.developer?.language ?? 'he',
  verified: Boolean(props.developer?.verifiedAt),
  autoSend: props.developer?.autoSend ?? false,
});
const errors = ref({});
const error = ref('');
const busy = ref(false);

// Verification is about one address.
watch(() => form.email, () => { form.verified = false; });
watch(() => form.verified, (verified) => { if (!verified) form.autoSend = false; });

async function save() {
  busy.value = true;
  error.value = '';
  errors.value = {};
  try {
    emit('saved', props.developer
      ? await api.updateDeveloper(props.developer.developerId, form)
      : await api.createDeveloper(form));
  } catch (err) {
    error.value = err.message;
    errors.value = err.details ?? {};
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <form class="space-y-4" @submit.prevent="save">
    <div class="grid gap-3 sm:grid-cols-2">
      <label v-for="[key, label, type] in TEXT" :key="key" class="field">{{ label }}
        <input v-model="form[key]" :type="type" class="input" dir="auto" :required="key === 'name'" :aria-invalid="Boolean(errors[key])" />
        <span v-if="errors[key]" class="normal-case tracking-normal text-tier-d">{{ errors[key] }}</span>
      </label>
      <label class="field">Write to them in
        <select v-model="form.language" class="input"><option value="he">Hebrew</option><option value="en">English</option></select>
      </label>
      <label class="field sm:col-span-2">Notes<textarea v-model="form.notes" rows="2" class="input" dir="auto" /></label>
    </div>
    <label class="flex items-start gap-2 text-sm">
      <input v-model="form.verified" type="checkbox" class="mt-0.5 size-4" :disabled="!form.email" />
      <span>Email verified <span class="help block">I checked that this address belongs to the developer and is right for buyer enquiries.</span></span>
    </label>
    <label class="flex items-start gap-2 text-sm">
      <input v-model="form.autoSend" type="checkbox" class="mt-0.5 size-4" :disabled="!form.verified" />
      <span>Send new applications automatically <span class="help block">For all their projects, as soon as you record that the investor agreed to share their details. At most 10 a day.</span></span>
    </label>
    <p v-if="error" role="alert" class="notice-error">{{ error }}</p>
    <button type="submit" class="btn btn-primary" :disabled="busy">Save contact</button>
  </form>
</template>
