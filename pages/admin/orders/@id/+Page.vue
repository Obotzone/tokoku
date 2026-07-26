<template>
  <section v-if="!order" class="alert alert-warning">Pesanan tidak ditemukan.</section>
  <section v-else class="space-y-6">
    <article class="card bg-base-100 shadow-sm">
      <div class="card-body space-y-3">
        <div class="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
          <div>
            <h1 class="text-2xl font-bold">Detail Pesanan #{{ order.id }}</h1>
            <p class="text-sm text-base-content/70">Nomor Pesanan: {{ order.orderNo }}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <StatusTag :type="getOrderStatusType(order.status)">{{ getOrderStatusLabel(order.status) }}</StatusTag>
            <StatusTag :type="getPaymentStatusType(order.paymentStatus)">{{ getPaymentStatusLabel(order.paymentStatus) }}</StatusTag>
            <StatusTag :type="getDeliveryStatusType(order.deliveryStatus)">{{ getDeliveryStatusLabel(order.deliveryStatus) }}</StatusTag>
          </div>
        </div>
        <div class="grid gap-4 md:grid-cols-2">
          <div class="space-y-1 text-sm">
            <div>Produk: {{ order.productName }}</div>
            <div>Jumlah: {{ order.quantity }}</div>
            <div>Harga Total: {{ formatCents(order.originalAmount || order.amount) }}</div>
            <div v-if="order.discountCodeStr">Kode Diskon: {{ order.discountCodeStr }}</div>
            <div v-if="order.discountAmount" class="text-orange-400">Diskon: -{{ formatCents(order.discountAmount) }}</div>
            <div class="font-bold">Total Dibayar: {{ formatCents(order.amount) }}</div>
            <div>Pembayaran: {{ getPaymentProviderLabel(order.paymentProvider) }}</div>
          </div>
          <div class="space-y-1 text-sm">
            <div>Kontak: {{ order.contactValue || '-' }}</div>
            <div v-if="order.receiverInfo">Info Pengiriman: {{ order.receiverInfo }}</div>
            <div>Catatan: {{ order.buyerNote || '-' }}</div>
            <div>Waktu Dibuat: {{ formatDate(order.createdAt) }}</div>
            <div>Token Pencarian: <code>{{ order.queryToken }}</code></div>
          </div>
        </div>
        <div v-if="(order.productDeliveryType === 'MANUAL' || order.productDeliveryType === 'EXPRESS') && order.paymentStatus === 'PAID' && order.deliveryStatus !== 'DELIVERED'" class="pt-2">
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">{{ order.productDeliveryType === 'EXPRESS' ? 'Isi Pengiriman Ekspres' : 'Isi Pengiriman Manual' }}</span>
            <textarea v-model="manualDeliveryContent" class="textarea textarea-bordered w-full" rows="4" :placeholder="order.productDeliveryType === 'EXPRESS' ? 'Contoh: Nomor resi, nama kurir, dll' : 'Contoh: Akun, kode aktivasi, dll'"></textarea>
          </label>
        </div>
        <div class="flex flex-wrap items-center gap-3 pt-2">
          <AppButton size="sm" variant="primary" :loading="delivering" :disabled="order.deliveryStatus === 'DELIVERED' || order.paymentStatus !== 'PAID'" @click="handleRedeliver">{{ deliveryActionLabel }}</AppButton>
          <AppButton size="sm" variant="outline" :loading="closing" :disabled="order.status === 'CLOSED'" @click="handleClose">Tutup Pesanan</AppButton>
          <span v-if="actionMessage" class="text-sm text-success">{{ actionMessage }}</span>
          <span v-if="actionError" class="text-sm text-error">{{ actionError }}</span>
        </div>
      </div>
    </article>

    <article class="card bg-base-100 shadow-sm">
      <div class="card-body">
        <h2 class="card-title">Riwayat Pengiriman</h2>
        <div v-if="order.deliveries.length" class="space-y-3">
          <div v-for="item in order.deliveries" :key="item.id" class="rounded-box bg-base-200 p-3 text-sm">
            <div>{{ item.contentSnapshot }}</div>
            <div class="mt-1 text-xs text-base-content/60">{{ formatDate(item.createdAt) }}</div>
          </div>
        </div>
        <p v-else class="text-sm text-base-content/60">Belum ada riwayat pengiriman.</p>
      </div>
    </article>

    <article class="card bg-base-100 shadow-sm">
      <div class="card-body">
        <h2 class="card-title">Log Pembayaran</h2>
        <div v-if="order.paymentLogs.length" class="space-y-3 max-h-96 overflow-y-auto">
          <div v-for="log in order.paymentLogs" :key="log.id" class="rounded-box bg-base-200 p-3 text-sm">
            <div class="flex items-center justify-between gap-2">
              <div class="font-medium">{{ log.eventType }}</div>
              <button v-if="log.rawPayload" class="btn btn-xs btn-ghost" @click="openRawPayload(log.rawPayload)">Detail</button>
            </div>
            <div class="text-xs text-base-content/60">{{ getVerifyStatusLabel(log.verifyStatus) }} · {{ formatDate(log.createdAt) }}</div>
            <div v-if="log.message" class="mt-1">{{ log.message }}</div>
          </div>
        </div>
        <p v-else class="text-sm text-base-content/60">Belum ada log pembayaran.</p>

        <dialog ref="payloadDialogRef" class="modal">
          <div class="modal-box max-w-2xl">
            <h3 class="font-bold text-lg mb-3">Payload Mentah</h3>
            <pre class="bg-base-200 rounded-box p-3 text-xs overflow-x-auto whitespace-pre-wrap break-all">{{ formattedPayload }}</pre>
            <div class="modal-action">
              <form method="dialog"><button class="btn btn-sm">Tutup</button></form>
            </div>
          </div>
          <form method="dialog" class="modal-backdrop"><button>Tutup</button></form>
        </dialog>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import { normalizeTelefuncError } from "../../../../lib/app-error";
import { computed, ref } from "vue";
import { useData } from "vike-vue/useData";
import { formatCents } from "../../../../lib/utils/money";
import {
  getDeliveryStatusLabel,
  getDeliveryStatusType,
  getOrderStatusLabel,
  getOrderStatusType,
  getPaymentProviderLabel,
  getPaymentStatusLabel,
  getPaymentStatusType,
  getVerifyStatusLabel,
} from "../../../../lib/utils/order-status";
import StatusTag from "../../../../components/StatusTag.vue";
import AppButton from "../../../../components/AppButton.vue";
import { onCloseOrder } from "./closeOrder.telefunc";
import { onRedeliver } from "./redeliver.telefunc";
import type { Data } from "./+data";

const { order } = useData<Data>();
const actionMessage = ref("");
const actionError = ref("");
const delivering = ref(false);
const closing = ref(false);
const manualDeliveryContent = ref("");
const payloadDialogRef = ref<HTMLDialogElement | null>(null);
const formattedPayload = ref("");

const deliveryActionLabel = computed(() => {
  if (!order) return "Kirim";
  if (order.productDeliveryType === "MANUAL") return "Kirim Manual";
  if (order.productDeliveryType === "EXPRESS") return "Kirim Ekspres";
  if (order.productDeliveryType === "FIXED_CARD") return "Kirim Konten Tetap";
  return "Kirim Ulang Otomatis";
});

function openRawPayload(raw: string) {
  try {
    formattedPayload.value = JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    formattedPayload.value = raw;
  }
  payloadDialogRef.value?.showModal();
}

import { inject } from "vue";
import { SITE_TIMEZONE_KEY, formatDateInTimezone } from "../../../../lib/utils/time";

const timezone = inject(SITE_TIMEZONE_KEY, "Asia/Shanghai");

function formatDate(value: string) {
  return formatDateInTimezone(value, timezone);
}

async function handleRedeliver() {
  if (!order || delivering.value) return;
  actionMessage.value = "";
  actionError.value = "";
  delivering.value = true;

  try {
    const result = await onRedeliver({ orderId: order.id, content: manualDeliveryContent.value });
    order.deliveryStatus = "DELIVERED";
    actionMessage.value = `${deliveryActionLabel.value} selesai, ${result.items.length} item terkirim.`;
  } catch (error) {
    actionError.value = normalizeTelefuncError(error, "Gagal mengirim");
  } finally {
    delivering.value = false;
  }
}

async function handleClose() {
  if (!order || closing.value) return;
  actionMessage.value = "";
  actionError.value = "";
  closing.value = true;

  try {
    await onCloseOrder({ orderId: order.id });
    order.status = "CLOSED";
    actionMessage.value = "Pesanan telah ditutup.";
  } catch (error) {
    actionError.value = normalizeTelefuncError(error, "Gagal menutup");
  } finally {
    closing.value = false;
  }
}
</script>
