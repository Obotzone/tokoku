<template>
  <div class="space-y-4">
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">ID Pedagang</span>
      <input v-model="modelValue.hashpayMerchantId" class="input input-bordered w-full" placeholder="489d9970-d5f8-47d1-8e86-d8c1ca3221fd" />
      <p class="text-xs text-base-content/60">Didapatkan dari daftar pedagang di panel HashPay, format UUID.</p>
    </label>
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Kunci Pribadi RSA Pedagang</span>
      <textarea v-model="modelValue.hashpayPrivateKey" class="textarea textarea-bordered w-full font-mono text-xs" rows="6" placeholder="-----BEGIN PRIVATE KEY-----&#10;...&#10;-----END PRIVATE KEY-----" />
      <p class="text-xs text-base-content/60">
        Kunci pribadi RSA yang dihasilkan saat membuat pedagang di panel HashPay (format PKCS#8), digunakan untuk menandatangani permintaan dan mendekripsi notifikasi callback. Hanya ditampilkan sekali saat pembuatan, harap simpan dengan aman.
      </p>
    </label>
    <label class="flex flex-col gap-1.5">
      <span class="label-text font-medium">Kode Mata Uang</span>
      <input v-model="modelValue.hashpayCurrency" class="input input-bordered w-full" placeholder="CNY" />
      <p class="text-xs text-base-content/60">Kode mata uang ISO 4217, misalnya CNY, USD, HKD, default CNY</p>
    </label>
  </div>
</template>

<script setup lang="ts">
defineProps<{ modelValue: Record<string, any> }>();
</script>
