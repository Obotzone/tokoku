<template>
  <ConfirmDialog ref="confirmRef" />
  
  <section class="card bg-base-100 shadow-sm">
    <div class="card-body space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold">Kelola Kode Diskon</h1>
        <AppButton size="sm" variant="primary" @click="showCreateModal = true">Buat Kode Diskon Baru</AppButton>
      </div>

      <DataTable
        :columns="columns"
        :rows="discountCodePage.items"
        :total="discountCodePage.total"
        :page="currentPage"
        :page-size="PAGE_SIZE"
        @update:page="fetchPage"
      >
        <template #type="{ value }">{{ value === 'FIXED' ? 'Nominal Tetap' : 'Persentase' }}</template>
        <template #value="{ row }">{{ row.type === 'FIXED' ? formatCents(row.value) : `${row.value}%` }}</template>
        <template #minAmount="{ value }">{{ value ? formatCents(value) : 'Tanpa Batas' }}</template>
        <template #maxUses="{ value }">{{ value || 'Tanpa Batas' }}</template>
        <template #usedCount="{ value }">{{ value }}</template>
        <template #productIds="{ row }">{{ getProductNames(row.productIds) }}</template>
        <template #expiresAt="{ value }">{{ value ? new Date(value).toLocaleString() : 'Tidak Pernah Kedaluwarsa' }}</template>
        <template #isActive="{ row }">
          <StatusTag :type="row.isActive ? 'success' : 'danger'">{{ row.isActive ? 'Aktif' : 'Nonaktif' }}</StatusTag>
        </template>
        <template #actions="{ row }">
          <div class="flex gap-2">
            <AppButton size="xs" variant="outline" @click="handleEdit(row)">Edit</AppButton>
            <AppButton size="xs" variant="danger" @click="handleDelete(row)">Hapus</AppButton>
          </div>
        </template>
      </DataTable>
    </div>
  </section>

  <!-- Buat/Edit Kode Diskon -->
  <dialog :class="{ 'modal modal-open': showCreateModal || showEditModal }">
    <div class="modal-box">
      <h3 class="font-bold text-lg">{{ showEditModal ? 'Edit Kode Diskon' : 'Buat Kode Diskon Baru' }}</h3>
      <form @submit.prevent="handleSubmit" class="space-y-4 mt-4">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Kode Diskon</span>
          <input v-model="form.code" type="text" class="input input-bordered w-full" placeholder="Masukkan kode diskon (huruf besar dan angka)" required />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Tipe Diskon</span>
          <select v-model="form.type" class="select select-bordered w-full" required>
            <option value="FIXED">Nominal Tetap (sen)</option>
            <option value="PERCENT">Persentase</option>
          </select>
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">{{ form.type === 'FIXED' ? 'Jumlah Diskon (sen)' : 'Persentase Diskon (1-100)' }}</span>
          <input v-model.number="form.value" type="number" class="input input-bordered w-full" :min="1" :max="form.type === 'PERCENT' ? 100 : undefined" required />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Pembelian minimum (sen, opsional)</span>
          <input v-model.number="form.minAmount" type="number" class="input input-bordered w-full" min="0" placeholder="0 = tanpa batas" />
        </label>

        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Jumlah maksimum penggunaan (opsional)</span>
          <input v-model.number="form.maxUses" type="number" class="input input-bordered w-full" min="0" placeholder="0 = tanpa batas" />
        </label>

        <div class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Batasi produk (opsional, kosongkan = semua produk)</span>
          <RemoteSelect
            v-model="selectedProductIds"
            :items="products"
            label-key="name"
            value-key="id"
            placeholder="Cari atau pilih produk..."
            :multiple="true"
            :searchable="true"
            empty-text="Produk tidak ditemukan"
          />
          <div v-if="selectedProductIds.length > 0" class="flex flex-wrap gap-1">
            <span 
              v-for="id in selectedProductIds" 
              :key="id"
              class="badge badge-primary badge-outline gap-1"
            >
              {{ products.find(p => p.id === id)?.name }}
              <button 
                class="btn btn-xs btn-ghost btn-circle -mr-1"
                @click="selectedProductIds = selectedProductIds.filter(i => i !== id)"
              >×</button>
            </span>
          </div>
          <p v-else class="text-xs text-base-content/60">Kosongkan = semua produk berlaku</p>
        </div>

        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Waktu kedaluwarsa (opsional)</span>
          <input v-model="form.expiresAt" type="datetime-local" class="input input-bordered w-full" />
        </label>

        <div v-if="showEditModal" class="form-control">
          <label class="label cursor-pointer">
            <span class="label-text">Aktif</span>
            <input v-model="form.isActive" type="checkbox" class="toggle toggle-primary" />
          </label>
        </div>

        <div class="modal-action">
          <AppButton type="button" variant="ghost" @click="closeModal">Batal</AppButton>
          <AppButton type="submit" variant="primary" :loading="submitting">{{ showEditModal ? 'Simpan' : 'Buat' }}</AppButton>
        </div>
      </form>
      <p v-if="formError" class="text-sm text-error mt-2">{{ formError }}</p>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button @click="closeModal">close</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { reactive, ref, useTemplateRef } from "vue";
import AppButton from "../../../components/AppButton.vue";
import DataTable from "../../../components/DataTable.vue";
import ConfirmDialog from "../../../components/ConfirmDialog.vue";
import StatusTag from "../../../components/StatusTag.vue";
import RemoteSelect from "../../../components/RemoteSelect.vue";
import { useData } from "vike-vue/useData";
import { formatCents } from "../../../lib/utils/money";
import { onQueryDiscountCodes, onCreateDiscountCode, onUpdateDiscountCode, onDeleteDiscountCode } from "./discountCodes.telefunc";
import type { Data } from "./+data";

const { discountCodes: initialDiscountCodes, products } = useData<Data>();

const PAGE_SIZE = 20;
const currentPage = ref(1);
const discountCodePage = ref(initialDiscountCodes);

const showCreateModal = ref(false);
const showEditModal = ref(false);
const submitting = ref(false);
const formError = ref("");
const editingId = ref<number | null>(null);
const selectedProductIds = ref<number[]>([]);
const confirmRef = useTemplateRef<InstanceType<typeof ConfirmDialog>>("confirmRef");

const form = reactive({
  code: "",
  type: "FIXED" as "FIXED" | "PERCENT",
  value: 0,
  minAmount: 0,
  maxUses: 0,
  expiresAt: "",
  isActive: true,
});

const columns = [
  { key: "code", label: "Kode Diskon" },
  { key: "type", label: "Tipe" },
  { key: "value", label: "Nilai Diskon" },
  { key: "minAmount", label: "Min. Pembelian" },
  { key: "maxUses", label: "Maks. Penggunaan" },
  { key: "usedCount", label: "Terpakai" },
  { key: "productIds", label: "Batasi Produk" },
  { key: "expiresAt", label: "Kedaluwarsa" },
  { key: "isActive", label: "Status" },
  { key: "actions", label: "Aksi" },
];

async function fetchPage(page: number) {
  const result = await onQueryDiscountCodes({
    page,
    pageSize: PAGE_SIZE,
  });
  discountCodePage.value = result;
  currentPage.value = page;
}

function getProductNames(productIds: string | null) {
  if (!productIds) return "Semua Produk";
  const ids = productIds.split(",").map(Number);
  const names = ids.map(id => products.find(p => p.id === id)?.name).filter(Boolean);
  return names.length > 0 ? names.join(", ") : productIds;
}

function handleEdit(row: any) {
  editingId.value = row.id;
  form.code = row.code;
  form.type = row.type;
  form.value = row.value;
  form.minAmount = row.minAmount || 0;
  form.maxUses = row.maxUses || 0;
  form.expiresAt = row.expiresAt ? new Date(row.expiresAt).toISOString().slice(0, 16) : "";
  form.isActive = row.isActive;
  selectedProductIds.value = row.productIds ? row.productIds.split(",").map(Number) : [];
  showEditModal.value = true;
}

async function handleDelete(row: any) {
  const ok = await confirmRef.value?.confirm({
    title: "Hapus Kode Diskon",
    message: `Yakin ingin menghapus kode diskon ${row.code}? Tindakan ini tidak dapat dibatalkan.`,
    confirmText: "Hapus",
    danger: true,
  });
  if (!ok) return;

  try {
    await onDeleteDiscountCode(row.id);
    await fetchPage(currentPage.value);
  } catch (error: any) {
    await confirmRef.value?.alert({ title: "Gagal menghapus", message: error.message || "Gagal menghapus" });
  }
}

async function handleSubmit() {
  submitting.value = true;
  formError.value = "";

  const productIdsStr = selectedProductIds.value.length > 0 ? selectedProductIds.value.join(",") : undefined;

  try {
    if (showEditModal.value && editingId.value) {
      await onUpdateDiscountCode(editingId.value, {
        code: form.code,
        type: form.type,
        value: form.value,
        minAmount: form.minAmount || null,
        maxUses: form.maxUses || null,
        productIds: productIdsStr || null,
        expiresAt: form.expiresAt || null,
        isActive: form.isActive,
      });
    } else {
      await onCreateDiscountCode({
        code: form.code,
        type: form.type,
        value: form.value,
        minAmount: form.minAmount || undefined,
        maxUses: form.maxUses || undefined,
        productIds: productIdsStr,
        expiresAt: form.expiresAt || undefined,
      });
    }

    await fetchPage(currentPage.value);
    closeModal();
  } catch (error: any) {
    formError.value = error.message || "Operasi gagal";
  } finally {
    submitting.value = false;
  }
}

function closeModal() {
  showCreateModal.value = false;
  showEditModal.value = false;
  editingId.value = null;
  form.code = "";
  form.type = "FIXED";
  form.value = 0;
  form.minAmount = 0;
  form.maxUses = 0;
  form.expiresAt = "";
  form.isActive = true;
  selectedProductIds.value = [];
  formError.value = "";
}
</script>
