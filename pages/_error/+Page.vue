<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 px-4">
    <div class="text-center space-y-4">
      <div class="text-8xl font-black text-base-content/10">{{ is404 ? '404' : '500' }}</div>
      <h1 class="text-2xl font-bold text-base-content">{{ heading }}</h1>
      <p class="text-base-content/60">{{ message }}</p>
      <AppButton href="/" variant="primary">Kembali ke Beranda</AppButton>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { usePageContext } from "vike-vue/usePageContext";
import AppButton from "../../components/AppButton.vue";

const pageContext = usePageContext();
const { is404, abortReason } = pageContext;
const heading = is404 ? "Halaman Tidak Ditemukan" : "Kesalahan Server";
const message = abortReason ?? (is404 ? "Halaman yang Anda kunjungi tidak ada atau telah dihapus." : "Terjadi kesalahan pada server, silakan coba lagi nanti.");
</script>