<template>
  <section class="space-y-6">
    <div class="grid gap-4 md:grid-cols-3">
      <article class="card bg-base-100 shadow-sm"><div class="card-body"><div class="text-sm text-base-content/60">Total Kartu</div><div class="text-3xl font-bold">{{ overview.total }}</div></div></article>
      <article class="card bg-base-100 shadow-sm"><div class="card-body"><div class="text-sm text-base-content/60">Stok Tersedia</div><div class="text-3xl font-bold text-success">{{ overview.available }}</div></div></article>
      <article class="card bg-base-100 shadow-sm"><div class="card-body"><div class="text-sm text-base-content/60">Terjual</div><div class="text-3xl font-bold text-secondary">{{ overview.sold }}</div></div></article>
    </div>

    <!-- 新增卡密弹窗 -->
    <dialog ref="addModalRef" class="modal">
      <div class="modal-box space-y-3">
        <form method="dialog"><button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button></form>
        <h3 class="text-lg font-bold">Tambah Kartu</h3>
        <select v-model="singleForm.productId" class="select select-bordered w-full">
          <option value="">Pilih produk kartu otomatis</option>
          <option v-for="product in autoCardProducts" :key="product.id" :value="String(product.id)">{{ product.name }}</option>
        </select>
        <input v-model="singleForm.batchNo" class="input input-bordered w-full" placeholder="Nomor Batch (opsional)" />
        <textarea v-model="singleForm.content" class="textarea textarea-bordered w-full" rows="4" placeholder="Masukkan isi kartu"></textarea>
        <p v-if="errorMessage" class="text-sm text-error">{{ errorMessage }}</p>
        <div class="modal-action">
          <AppButton variant="primary" @click="handleCreateCard">Tambah Kartu</AppButton>
          <form method="dialog"><button class="btn btn-ghost">Batal</button></form>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>

    <!-- 批量导入弹窗 -->
    <dialog ref="importModalRef" class="modal">
      <div class="modal-box space-y-3">
        <form method="dialog"><button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button></form>
        <h3 class="text-lg font-bold">Impor Massal</h3>
        <select v-model="importForm.productId" class="select select-bordered w-full">
          <option value="">Pilih produk kartu otomatis</option>
          <option v-for="product in autoCardProducts" :key="product.id" :value="String(product.id)">{{ product.name }}</option>
        </select>
        <input v-model="importForm.batchNo" class="input input-bordered w-full" placeholder="Nomor Batch (opsional)" />
        <textarea v-model="importForm.lines" class="textarea textarea-bordered w-full" rows="8" placeholder="Satu kartu per baris"></textarea>
        <p v-if="errorMessage" class="text-sm text-error">{{ errorMessage }}</p>
        <div class="modal-action">
          <AppButton variant="primary" @click="handleImportCards">Impor Kartu</AppButton>
          <form method="dialog"><button class="btn btn-ghost">Batal</button></form>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>
    </dialog>

    <section class="card bg-base-100 shadow-sm">
      <div class="card-body space-y-4">
        <div class="flex items-center justify-between gap-4">
          <h2 class="text-xl font-bold">Daftar Stok</h2>
          <div class="flex gap-2">
            <AppButton size="sm" variant="primary" @click="addModalRef?.showModal()">Tambah Kartu</AppButton>
            <AppButton size="sm" variant="outline" @click="importModalRef?.showModal()">Impor Massal</AppButton>
            <AppButton size="sm" variant="danger" @click="handleDeleteUnused">Hapus Stok Terjual</AppButton>
          </div>
        </div>
        <p v-if="message" class="text-sm text-base-content/70">{{ message }}</p>

        <!-- 搜索筛选 -->
        <div class="flex flex-wrap gap-3 items-center">
          <select v-model="filter.productId" class="select select-sm select-bordered w-46">
            <option value="">Semua Produk Kartu</option>
            <option v-for="product in autoCardProducts" :key="product.id" :value="String(product.id)">{{ product.name }}</option>
          </select>
          <select v-model="filter.status" class="select select-sm select-bordered w-auto">
            <option value="">Semua Status</option>
            <option value="UNUSED">Belum Terjual</option>
            <option value="SOLD">Terjual</option>
            <option value="LOCKED">Terkunci</option>
            <option value="INVALID">Tidak Valid</option>
          </select>
          <input v-model="filter.batchNo" class="input input-sm input-bordered w-52" placeholder="Nomor Batch" />
          <input v-model="filter.startDate" type="date" class="input input-sm input-bordered w-46" />
          <input v-model="filter.endDate" type="date" class="input input-sm input-bordered w-46" />
        </div>
        <div class="flex gap-3">
          <AppButton size="sm" variant="primary" @click="handleSearch">Cari</AppButton>
          <AppButton size="sm" variant="ghost" @click="handleReset">Atur Ulang</AppButton>
        </div>

        <DataTable
          :columns="columns"
          :rows="cardPage.items"
          :total="cardPage.total"
          :page="currentPage"
          :page-size="PAGE_SIZE"
          @update:page="handlePageChange"
        >
          <template #contentPreview="{ value }">
            <code>{{ value }}</code>
          </template>
          <template #status="{ value }">
            <StatusTag :type="getCardStatusType(value)">{{ getStatusLabel(value) }}</StatusTag>
          </template>
          <template #createdAt="{ value }">
            {{ formatDate(value) }}
          </template>
          <template #actions="{ row }">
            <AppButton v-if="row.status === 'UNUSED'" size="xs" variant="danger" @click="handleDeleteCard(row.id)">Hapus</AppButton>
          </template>
        </DataTable>
      </div>
    </section>
  </section>
  <!-- 确认弹窗 -->
  <ConfirmDialog ref="confirmRef" />
</template>

<script setup lang="ts">
import { reactive, ref, useTemplateRef } from "vue";
import { useData } from "vike-vue/useData";
import { normalizeTelefuncError } from "../../../lib/app-error";
import ConfirmDialog from "../../../components/ConfirmDialog.vue";
import { onCreateCard } from "./createCard.telefunc";
import { onDeleteUnusedCards } from "./deleteUnusedCards.telefunc";
import { onImportCards } from "./importCards.telefunc";
import { onQueryCards } from "./queryCards.telefunc";
import { onDeleteCard } from "./deleteCard.telefunc";
import DataTable from "../../../components/DataTable.vue";
import StatusTag from "../../../components/StatusTag.vue";
import AppButton from "../../../components/AppButton.vue";
import type { Data } from "./+data";

const { cards, products, overview } = useData<Data>();
const autoCardProducts = products.filter((product) => product.deliveryType === "CARD_AUTO");

const PAGE_SIZE = 20;
const currentPage = ref(1);
const cardPage = ref({ items: [...cards], total: cards.length });

const addModalRef = useTemplateRef<HTMLDialogElement>("addModalRef");
const importModalRef = useTemplateRef<HTMLDialogElement>("importModalRef");
const confirmRef = useTemplateRef<InstanceType<typeof ConfirmDialog>>("confirmRef");
const message = ref("");
const errorMessage = ref("");

const filter = reactive({ productId: "", batchNo: "", status: "", startDate: "", endDate: "" });

const singleForm = reactive({ productId: "", content: "", batchNo: "" });
const importForm = reactive({ productId: "", lines: "", batchNo: "" });

const columns = [
  { key: "id", label: "ID" },
  { key: "productName", label: "Produk" },
  { key: "contentPreview", label: "Pratinjau Kartu" },
  { key: "batchNo", label: "Batch" },
  { key: "status", label: "Status" },
  { key: "orderId", label: "Pesanan" },
  { key: "createdAt", label: "Waktu Dibuat" },
  { key: "actions", label: "Aksi" },
];

import { inject } from "vue";
import { SITE_TIMEZONE_KEY, formatDateInTimezone } from "../../../lib/utils/time";

const timezone = inject(SITE_TIMEZONE_KEY, "Asia/Shanghai");

function formatDate(value: string) {
  return formatDateInTimezone(value, timezone);
}

function getStatusLabel(status: string) {
  return ({ UNUSED: "Belum Terjual", SOLD: "Terjual", LOCKED: "Terkunci", INVALID: "Tidak Valid" } as Record<string, string>)[status] || status;
}

function getCardStatusType(status: string): "success" | "default" | "warning" | "danger" {
  return ({ UNUSED: "success", SOLD: "default", LOCKED: "warning", INVALID: "danger" } as Record<string, "success" | "default" | "warning" | "danger">)[status] ?? "default";
}

async function fetchPage(page: number) {
  const result = await onQueryCards({
    productId: filter.productId ? Number(filter.productId) : undefined,
    batchNo: filter.batchNo || undefined,
    status: filter.status || undefined,
    startDate: filter.startDate || undefined,
    endDate: filter.endDate || undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  cardPage.value = result;
  currentPage.value = page;
}

async function handleSearch() {
  await fetchPage(1);
}

async function handleReset() {
  filter.productId = "";
  filter.batchNo = "";
  filter.status = "";
  filter.startDate = "";
  filter.endDate = "";
  await fetchPage(1);
}

async function handlePageChange(page: number) {
  await fetchPage(page);
}

async function handleCreateCard() {
  message.value = "";
  errorMessage.value = "";
  try {
    const result = await onCreateCard({
      productId: Number(singleForm.productId),
      content: singleForm.content,
      batchNo: singleForm.batchNo,
    });
    // 检查是否需要确认重复卡密
    if (result && typeof result === 'object' && 'requiresConfirmation' in result && result.requiresConfirmation) {
      const ok = await confirmRef.value?.confirm({
        title: "Kartu Duplikat",
        message: result.message,
        confirmText: "Tetap Tambah",
      });
      if (!ok) return;
      // 用户确认后，强制添加
      await onCreateCard({
        productId: Number(singleForm.productId),
        content: singleForm.content,
        batchNo: singleForm.batchNo,
        force: true,
      });
    }
    singleForm.content = "";
    singleForm.batchNo = "";
    addModalRef.value?.close();
    message.value = "Berhasil ditambahkan";
    await fetchPage(1);
  } catch (error) {
    errorMessage.value = normalizeTelefuncError(error, "Gagal menambahkan");
  }
}

async function handleImportCards() {
  message.value = "";
  errorMessage.value = "";
  try {
    let result = await onImportCards({
      productId: Number(importForm.productId),
      lines: importForm.lines,
      batchNo: importForm.batchNo,
    });
    // Step 1: 检查输入编辑框是否有重复项目
    if (result && typeof result === 'object' && 'requiresConfirmation' in result && result.requiresConfirmation && result.type === 'input_duplicates') {
      const ok = await confirmRef.value?.confirm({
        title: "Input Duplikat",
        message: result.message,
        confirmText: "Hapus Duplikat",
      });
      if (ok) {
        // 点击"删除重复" → 回显去重内容到编辑框，停止
        importForm.lines = result.items.join('\n');
        return;
      }
      // 点击"取消" → 跳过输入去重，继续检查数据库重复
      result = await onImportCards({
        productId: Number(importForm.productId),
        lines: importForm.lines,
        batchNo: importForm.batchNo,
        skipInputDedup: true,
      });
    }

    // Step 2: 检查数据库是否有重复卡密
    if (result && typeof result === 'object' && 'requiresConfirmation' in result && result.requiresConfirmation && result.type === 'db_duplicates') {
      const ok = await confirmRef.value?.confirm({
        title: "Kartu Duplikat di DB",
        message: result.message,
        confirmText: "Tetap Tambah",
      });
      if (!ok) return;
      // 点击"继续添加" → 强制导入
      result = await onImportCards({
        productId: Number(importForm.productId),
        lines: importForm.lines,
        batchNo: importForm.batchNo,
        skipInputDedup: true,
        force: true,
      });
    }
    importForm.lines = "";
    importForm.batchNo = "";
    importModalRef.value?.close();
    message.value = `Berhasil mengimpor ${result.count} kartu`;
    await fetchPage(1);
  } catch (error) {
    errorMessage.value = normalizeTelefuncError(error, "Gagal mengimpor");
  }
}

async function handleDeleteCard(id: number) {
  const ok = await confirmRef.value?.confirm({ title: "Hapus Kartu", message: `Hapus kartu #${id}? Tindakan ini tidak dapat dibatalkan.`, confirmText: "Hapus", danger: true });
  if (!ok) return;
  message.value = "";
  errorMessage.value = "";
  try {
    await onDeleteCard({ id });
    message.value = `Kartu #${id} telah dihapus`;
    await fetchPage(currentPage.value);
  } catch (error) {
    errorMessage.value = normalizeTelefuncError(error, "Gagal menghapus");
  }
}

async function handleDeleteUnused() {
  if (!filter.productId) {
    await confirmRef.value?.alert({ title: "Peringatan", message: "Pilih produk di area filter terlebih dahulu" });
    return;
  }
  const product = products.find(p => String(p.id) === filter.productId);
  const ok = await confirmRef.value?.confirm({ title: "Hapus Stok Terjual", message: `Hapus semua kartu terjual untuk "${product?.name ?? filter.productId}"? Tindakan ini tidak dapat dibatalkan.`, confirmText: "Hapus", danger: true });
  if (!ok) return;
  message.value = "";
  errorMessage.value = "";
  try {
    const result = await onDeleteUnusedCards({ productId: Number(filter.productId) });
    message.value = `${result.count} kartu terjual telah dihapus`;
    await fetchPage(currentPage.value);
  } catch (error) {
    errorMessage.value = normalizeTelefuncError(error, "Gagal menghapus");
  }
}
</script>