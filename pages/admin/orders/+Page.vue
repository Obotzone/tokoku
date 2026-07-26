<template>
  <section class="card bg-base-100 shadow-sm">
    <div class="card-body space-y-4">
      <h1 class="text-2xl font-bold">Kelola Pesanan</h1>

      <!-- 搜索筛选 -->
      <div class="flex flex-wrap gap-3 items-center">
        <input v-model="filter.orderNo" class="input input-sm input-bordered w-48" placeholder="Nomor Pesanan" />
        <input v-model="filter.productName" class="input input-sm input-bordered w-40" placeholder="Nama Produk" />
        <select v-model="filter.paymentProvider" class="select select-sm select-bordered w-36">
          <option value="">Semua Metode Pembayaran</option>
          <option value="EPAY">Epay</option>
          <option value="ALIPAY">Alipay</option>
          <option value="ALIPAY_FACE">Alipay Face</option>
          <option value="STRIPE">Stripe</option>
          <option value="BEPUSDT">BEpusdt</option>
          <option value="FREE_PAY">Gratis</option>
        </select>
        <select v-model="filter.status" class="select select-sm select-bordered w-32">
          <option value="">Semua Status Pesanan</option>
          <option value="PENDING">Menunggu</option>
          <option value="PAID">Dibayar</option>
          <option value="DELIVERED">Terkirim</option>
          <option value="CLOSED">Ditutup</option>
          <option value="FAILED">Gagal</option>
        </select>
        <!-- <select v-model="filter.paymentStatus" class="select select-sm select-bordered w-32">
          <option value="">Semua Status Pembayaran</option>
          <option value="UNPAID">Belum Dibayar</option>
          <option value="PAID">Dibayar</option>
          <option value="FAILED">Pembayaran Gagal</option>
        </select> -->
        <input v-model="filter.startDate" type="date" class="input input-sm input-bordered w-40" />
        <input v-model="filter.endDate" type="date" class="input input-sm input-bordered w-40" />
        <AppButton size="sm" variant="primary" @click="handleSearch">Cari</AppButton>
        <AppButton size="sm" variant="ghost" @click="handleReset">Atur Ulang</AppButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="orderPage.items"
        :total="orderPage.total"
        :page="currentPage"
        :page-size="PAGE_SIZE"
        @update:page="fetchPage"
      >
        <template #amount="{ value }">{{ formatCents(value) }}</template>
        <template #discountCodeStr="{ value }">{{ value || '-' }}</template>
        <template #paymentProvider="{ value }">{{ getPaymentProviderLabel(value) }}</template>
        <template #status="{ row }">
          <StatusTag :type="getOrderStatusType(row.status)">{{ getOrderStatusLabel(row.status) }}</StatusTag>
          <!-- <StatusTag :type="getPaymentStatusType(row.paymentStatus)">{{ getPaymentStatusLabel(row.paymentStatus) }}</StatusTag> -->
          <!-- <StatusTag :type="getDeliveryStatusType(row.deliveryStatus)">{{ getDeliveryStatusLabel(row.deliveryStatus) }}</StatusTag> -->
        </template>
        <template #createdAt="{ value }">{{ new Date(value).toLocaleString() }}</template>
        <template #actions="{ row }">
          <AppButton :href="`/admin/orders/${row.id}`" size="xs" variant="outline">Detail</AppButton>
        </template>
      </DataTable>
    </div>
  </section>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import AppButton from "../../../components/AppButton.vue";
import { useData } from "vike-vue/useData";
import DataTable from "../../../components/DataTable.vue";
import { formatCents } from "../../../lib/utils/money";
import { getDeliveryStatusLabel, getDeliveryStatusType, getOrderStatusLabel, getOrderStatusType, getPaymentProviderLabel, getPaymentStatusLabel, getPaymentStatusType } from "../../../lib/utils/order-status";
import StatusTag from "../../../components/StatusTag.vue";
import { onQueryOrders } from "./queryOrders.telefunc";
import type { Data } from "./+data";

const { orders } = useData<Data>();

const PAGE_SIZE = 20;
const currentPage = ref(1);
const orderPage = ref(orders);

const filter = reactive({ orderNo: "", productName: "", paymentProvider: "", status: "", paymentStatus: "", startDate: "", endDate: "" });

const columns = [
  { key: "orderNo", label: "Nomor Pesanan" },
  { key: "productName", label: "Produk" },
  { key: "amount", label: "Jumlah" },
  { key: "discountCodeStr", label: "Kode Diskon" },
  { key: "paymentProvider", label: "Pembayaran" },
  { key: "status", label: "Status" },
  { key: "createdAt", label: "Waktu" },
  { key: "actions", label: "Aksi" },
];

async function fetchPage(page: number) {
  orderPage.value = await onQueryOrders({
    orderNo: filter.orderNo || undefined,
    productName: filter.productName || undefined,
    paymentProvider: filter.paymentProvider || undefined,
    status: filter.status || undefined,
    paymentStatus: filter.paymentStatus || undefined,
    startDate: filter.startDate || undefined,
    endDate: filter.endDate || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  currentPage.value = page;
}

async function handleSearch() { await fetchPage(1); }

/**
 * 获取订单状态对应的样式类，采用 badge-soft 提升可读性
 */


async function handleReset() {
  filter.orderNo = "";
  filter.productName = "";
  filter.paymentProvider = "";
  filter.status = "";
  filter.paymentStatus = "";
  filter.startDate = "";
  filter.endDate = "";
  await fetchPage(1);
}
</script>