<template>
  <div class="space-y-4">
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Secret Key</span>
      <SecretInput v-model="modelValue.stripeSecretKey" placeholder="sk_live_..." />
    </label>
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Webhook Secret</span>
      <SecretInput v-model="modelValue.stripeWebhookSecret" placeholder="whsec_..." />
      <p class="text-xs text-base-content/60">
        Ambil API Key dari <a href="https://dashboard.stripe.com/apikeys" target="_blank" class="link">Stripe Dashboard</a>, Webhook Secret didapatkan setelah membuat endpoint di halaman <a href="https://dashboard.stripe.com/webhooks" target="_blank" class="link">Webhooks</a>. Pilih event callback <code>checkout.session.completed</code>.
      </p>
    </label>
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Kode Mata Uang</span>
      <input v-model="modelValue.stripeCurrency" class="input input-bordered w-full" placeholder="cny" />
      <p class="text-xs text-base-content/60">Kode mata uang ISO 4217, misalnya cny, usd, hkd, default cny</p>
    </label>
  </div>
</template>

<script setup lang="ts">
import SecretInput from "../../../../components/SecretInput.vue";
defineProps<{ modelValue: Record<string, any> }>();
</script>