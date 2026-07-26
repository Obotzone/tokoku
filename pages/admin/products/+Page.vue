<template>
  <section class="card bg-base-100 shadow-sm">
    <div class="card-body space-y-4">
      <div class="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h1 class="text-2xl font-bold">Kelola Produk</h1>
          <p class="text-sm text-base-content/70">Kelola harga, kategori, status tampil/turun, dan batas pembelian.</p>
        </div>
        <AppButton href="/admin/products/new" variant="primary" size="sm">Buat Produk Baru</AppButton>
      </div>

      <div class="flex flex-wrap gap-3 items-center">
        <input v-model="filter.name" class="input input-sm input-bordered w-48" placeholder="Nama Produk" />
        <select v-model="filter.status" class="select select-sm select-bordered w-32">
          <option value="">Semua Status</option>
          <option value="ACTIVE">Aktif</option>
          <option value="INACTIVE">Nonaktif</option><option value="DRAFT">Draf</option>
        </select>
        <AppButton size="sm" variant="primary" @click="handleSearch">Cari</AppButton>
        <AppButton size="sm" variant="ghost" @click="handleReset">Atur Ulang</AppButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="pageData.items"
        :total="pageData.total"
        :page="currentPage"
        :page-size="PAGE_SIZE"
        empty-text="Belum ada produk, buat produk pertama."
        @update:page="fetchPage"
      >
        <template #name="{ row }">
          <div class="font-medium">{{ row.name }}</div>
          <div class="text-xs text-base-content/60">{{ row.slug }}</div>
        </template>
        <template #categoryName="{ value }">{{ value || 'Tanpa Kategori' }}</template>
        <template #deliveryType="{ value }">
          <StatusTag :type="getDeliveryTypeTagType(value)" variant="pill">
            {{ getDeliveryTypeLabel(value) }}
          </StatusTag>
        </template>
        <template #price="{ value }">{{ formatCents(value) }}</template>
        <template #buy="{ row }">{{ row.minBuy }} - {{ row.maxBuy }}</template>
        <template #status="{ row }">
          <StatusTag :type="row.status === 'ACTIVE' ? 'success' : 'default'">
            {{ row.status === 'ACTIVE' ? 'Aktif' : 'Nonaktif' }}
          </StatusTag>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-2">
            <AppButton :href="`/admin/products/${row.id}/edit`" variant="outline" size="xs">Edit</AppButton>
            <AppButton size="xs" variant="danger" @click="handleDelete(row)">Hapus</AppButton>
          </div>
        </template>
      </DataTable>
    </div>
  </section>
  <ConfirmDialog ref="confirmRef" />
</template>

<script setup lang="ts">
import { normalizeTelefuncError } from "../../../lib/app-error";
import { ref, reactive, useTemplateRef } from "vue";
import AppButton from "../../../components/AppButton.vue";
import ConfirmDialog from "../../../components/ConfirmDialog.vue";
import DataTable from "../../../components/DataTable.vue";
import StatusTag from "../../../components/StatusTag.vue";
import { useData } from "vike-vue/useData";
import { formatCents } from "../../../lib/utils/money";
import { onDeleteProduct } from "./deleteProduct.telefunc";
import { onQueryProducts } from "./queryProducts.telefunc";
import type { Data } from "./+data";

const { products, total } = useData<Data>();

const PAGE_SIZE = 20;
const currentPage = ref(1);
const pageData = ref({ items: [...products], total });
const filter = reactive({ name: "", status: "" });
const confirmRef = useTemplateRef<InstanceType<typeof ConfirmDialog>>("confirmRef");

const columns = [
  { key: "id", label: "ID" },
  { key: "name", label: "Produk" },
  { key: "categoryName", label: "Kategori" },
  { key: "deliveryType", label: "Metode Kirim" },
  { key: "price", label: "Harga" },
  { key: "buy", label: "Batas Beli" },
  { key: "status", label: "Status" },
  { key: "actions", label: "Aksi" },
];

function getDeliveryTypeLabel(deliveryType: string) {
  switch (deliveryType) {
    case "CARD_AUTO":
      return "Kirim Kartu Otomatis";
    case "FIXED_CARD":
      return "Kirim Konten Tetap Otomatis";
    case "MANUAL":
      return "Kirim Manual";
    case "EXPRESS":
      return "Kirim Ekspres";
    default:
      return deliveryType;
  }
}

function getDeliveryTypeTagType(deliveryType: string): "primary" | "success" | "danger" | "warning" | "default" {
  switch (deliveryType) {
    case "CARD_AUTO":
      return "primary";
    case "FIXED_CARD":
      return "success";
    case "MANUAL":
      return "warning";
    case "EXPRESS":
      return "warning";
    default:
      return "default";
  }
}

async function fetchPage(page: number) {
  pageData.value = await onQueryProducts({
    name: filter.name || undefined,
    status: filter.status || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  currentPage.value = page;
}

async function handleSearch() { await fetchPage(1); }

async function handleReset() {
  filter.name = "";
  filter.status = "";
  await fetchPage(1);
}

async function handleDelete(product: (typeof products)[number]) {
  if (!await confirmRef.value?.confirm({ title: "Hapus Produk", message: `Konfirmasi hapus produk "${product.name}"?`, confirmText: "Hapus", danger: true })) return;
  try {
    await onDeleteProduct({ id: product.id });
    await fetchPage(currentPage.value);
  } catch (error) {
    await confirmRef.value?.alert({ title: "Kesalahan", message: normalizeTelefuncError(error, "Gagal menghapus") });
  }
}
</script>