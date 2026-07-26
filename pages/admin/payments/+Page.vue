<template>
  <section class="space-y-6">
    <div class="alert alert-info">
      <span class="text-white">Sebelum mengaktifkan pembayaran, silakan kunjungi "Pengaturan Situs" untuk mengatur alamat situs web, jika tidak hasil pembayaran tidak dapat diperoleh.</span>
    </div>
    <div role="tablist" class="tabs tabs-border">
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'BEPUSDT' }" @click="activeTab = 'BEPUSDT'">
        BEpusdt
        <span v-if="localConfigs.BEPUSDT?.isEnabled" class="ml-1.5 inline-block w-2 h-2 rounded-full bg-success"></span>
      </a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'EPAY' }" @click="activeTab = 'EPAY'">
        Epay
        <span v-if="localConfigs.EPAY?.isEnabled" class="ml-1.5 inline-block w-2 h-2 rounded-full bg-success"></span>
      </a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'ALIPAY' }" @click="activeTab = 'ALIPAY'">
        Alipay
        <span v-if="localConfigs.ALIPAY?.isEnabled" class="ml-1.5 inline-block w-2 h-2 rounded-full bg-success"></span>
      </a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'ALIPAY_FACE' }" @click="activeTab = 'ALIPAY_FACE'">
        Alipay Face
        <span v-if="localConfigs.ALIPAY_FACE?.isEnabled" class="ml-1.5 inline-block w-2 h-2 rounded-full bg-success"></span>
      </a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'STRIPE' }" @click="activeTab = 'STRIPE'">
        Stripe
        <span v-if="localConfigs.STRIPE?.isEnabled" class="ml-1.5 inline-block w-2 h-2 rounded-full bg-success"></span>
      </a>
      <a role="tab" class="tab" :class="{ 'tab-active': activeTab === 'HASHPAY' }" @click="activeTab = 'HASHPAY'">
        HashPay
        <span v-if="localConfigs.HASHPAY?.isEnabled" class="ml-1.5 inline-block w-2 h-2 rounded-full bg-success"></span>
      </a>
    </div>
    <PaymentConfigCard v-if="activeTab === 'BEPUSDT'" provider="BEPUSDT" title="Usdt/Usdc (Kripto)" :initial-value="localConfigs.BEPUSDT" @saved="localConfigs.BEPUSDT = $event" />
    <PaymentConfigCard v-if="activeTab === 'EPAY'" provider="EPAY" title="Epay (Agregator)" :initial-value="localConfigs.EPAY" @saved="localConfigs.EPAY = $event" />
    <PaymentConfigCard v-if="activeTab === 'ALIPAY'" provider="ALIPAY" title="Alipay (Resmi)" :initial-value="localConfigs.ALIPAY" @saved="localConfigs.ALIPAY = $event" />
    <PaymentConfigCard v-if="activeTab === 'ALIPAY_FACE'" provider="ALIPAY_FACE" title="Alipay Face" :initial-value="localConfigs.ALIPAY_FACE" @saved="localConfigs.ALIPAY_FACE = $event" />
    <PaymentConfigCard v-if="activeTab === 'STRIPE'" provider="STRIPE" title="Stripe (Kartu Kredit)" :initial-value="localConfigs.STRIPE" @saved="localConfigs.STRIPE = $event" />
    <PaymentConfigCard v-if="activeTab === 'HASHPAY'" provider="HASHPAY" title="HashPay (Kripto)" :initial-value="localConfigs.HASHPAY" @saved="localConfigs.HASHPAY = $event" />
  </section>
</template>

<script setup lang="ts">
import { ref, reactive } from "vue";
import { useData } from "vike-vue/useData";
import PaymentConfigCard from "./PaymentConfigCard.vue";
import type { Data } from "./+data";

const { configs } = useData<Data>();
const activeTab = ref("BEPUSDT");
const localConfigs = reactive<Record<string, any>>({ ...configs });
</script>