<template>
  <div class="space-y-4">
    <div class="grid gap-4 md:grid-cols-2">
      <label class="flex flex-col gap-1.5">
        <span class="label-text font-medium">App ID</span>
        <input v-model="modelValue.alipayAppId" class="input input-bordered w-full" placeholder="App ID Alipay Open Platform" />
      </label>
    </div>
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Kunci Pribadi Aplikasi (PKCS#8, tanpa header/footer dan baris baru)</span>
      <SecretInput v-model="modelValue.alipayPrivateKey" placeholder="MIIEvgIBADANBgkq..." />
    </label>
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Kunci Publik Alipay (untuk verifikasi, tanpa header/footer dan baris baru)</span>
      <SecretInput v-model="modelValue.alipayPublicKey" placeholder="MIIBIjANBgkq..." />
    </label>
    <p class="text-xs text-base-content/60">Alat pembuatan kunci: <a href="https://opendocs.alipay.com/common/02kipl" target="_blank" class="link">Alat Kunci Alipay</a></p>
  </div>
</template>

<script setup lang="ts">
import SecretInput from "../../../../components/SecretInput.vue";
defineProps<{ modelValue: Record<string, any> }>();
</script>
