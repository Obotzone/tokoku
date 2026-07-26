<template>
  <section class="card bg-base-100 shadow-sm">
    <div class="card-body space-y-4">
      <div>
        <h1 class="text-2xl font-bold">{{ title }}</h1>
        <p class="text-sm text-base-content/70">Penyimpanan produk terhubung ke database nyata.</p>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Nama Produk</span>
          <input v-model="form.name" class="input input-bordered w-full" />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Subjudul</span>
          <input v-model="form.subtitle" class="input input-bordered w-full" />
        </label>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Kategori</span>
          <select v-model="form.categoryId" class="select select-bordered w-full">
            <option value="">Tanpa Kategori</option>
            <option v-for="category in categories" :key="category.id" :value="String(category.id)">
              {{ category.name }}
            </option>
          </select>
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Slug</span>
          <input v-model="form.slug" class="input input-bordered w-full" placeholder="Kosongkan untuk auto" />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Status</span>
          <select v-model="form.status" class="select select-bordered w-full">
            <option value="ACTIVE">Aktif</option>
            <option value="INACTIVE">Nonaktif</option>
            <option value="DRAFT">Draf</option>
          </select>
        </label>
      </div>

      <div class="space-y-3 rounded-box border border-base-200 p-4">
        <div>
          <div class="text-sm font-medium">Metode Pengiriman</div>
          <p class="text-xs text-base-content/60">Metode pengiriman menentukan sumber stok dan aksi pengiriman setelah pembayaran.</p>
        </div>
        <div class="grid gap-3 md:grid-cols-4">
          <label class="rounded-box border border-base-300 p-3" :class="form.deliveryType === 'CARD_AUTO' ? 'border-primary bg-primary/5' : ''">
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium">Kartu Otomatis</span>
              <input v-model="form.deliveryType" type="radio" class="radio radio-primary radio-sm" value="CARD_AUTO" />
            </div>
            <p class="mt-1 text-xs text-base-content/60">Secara otomatis menugaskan kartu yang belum terjual dari stok.</p>
          </label>
          <label class="rounded-box border border-base-300 p-3" :class="form.deliveryType === 'FIXED_CARD' ? 'border-primary bg-primary/5' : ''">
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium">Konten Tetap</span>
              <input v-model="form.deliveryType" type="radio" class="radio radio-primary radio-sm" value="FIXED_CARD" />
            </div>
            <p class="mt-1 text-xs text-base-content/60">Mengirim konten tetap yang sama setiap pembayaran, tanpa stok kartu.</p>
          </label>
          <label class="rounded-box border border-base-300 p-3" :class="form.deliveryType === 'MANUAL' ? 'border-primary bg-primary/5' : ''">
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium">Manual</span>
              <input v-model="form.deliveryType" type="radio" class="radio radio-primary radio-sm" value="MANUAL" />
            </div>
            <p class="mt-1 text-xs text-base-content/60">Menunggu admin mengisi konten pengiriman di detail pesanan.</p>
          </label>
          <label class="rounded-box border border-base-300 p-3" :class="form.deliveryType === 'EXPRESS' ? 'border-primary bg-primary/5' : ''">
            <div class="flex items-center justify-between gap-2">
              <span class="font-medium">Ekspres</span>
              <input v-model="form.deliveryType" type="radio" class="radio radio-primary radio-sm" value="EXPRESS" />
            </div>
            <p class="mt-1 text-xs text-base-content/60">Pembeli mengisi info pengiriman saat pesan, admin mengatur pengiriman setelah bayar.</p>
          </label>
        </div>
        <label v-if="form.deliveryType === 'FIXED_CARD'" class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Konten Pengiriman Tetap</span>
          <textarea v-model="form.fixedDeliveryContent" class="textarea textarea-bordered w-full" rows="5" placeholder="Pembeli akan menerima konten tetap ini setelah membayar"></textarea>
        </label>
        <label v-if="form.deliveryType === 'MANUAL' || form.deliveryType === 'EXPRESS'" class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Stok Fisik</span>
          <input v-model.number="form.physicalStock" type="number" min="0" class="input input-bordered w-full" placeholder="Kosongkan = tanpa batas stok" />
          <span class="text-xs text-base-content/60">Atur jumlah stok, setiap pesanan mengurangi 1. Kosongkan = tanpa batas stok.</span>
        </label>
        <label v-if="form.deliveryType === 'MANUAL'" class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Instruksi Pengiriman Manual (opsional)</span>
          <textarea v-model="form.manualDeliveryHint" class="textarea textarea-bordered w-full" rows="3" placeholder="Contoh: Silakan tinggalkan info akun, admin akan memproses dalam 24 jam"></textarea>
        </label>
        <label v-if="form.deliveryType === 'EXPRESS'" class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Instruksi Pengiriman Ekspres (opsional)</span>
          <textarea v-model="form.manualDeliveryHint" class="textarea textarea-bordered w-full" rows="3" placeholder="Contoh: Silakan isi alamat pengiriman, admin akan mengatur pengiriman dalam 48 jam"></textarea>
        </label>
      </div>

      <div class="space-y-3 rounded-box border border-base-200 p-4">
        <div class="text-sm font-medium">Harga & Aturan Pembelian</div>
        <div class="grid gap-4 md:grid-cols-4">
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Harga (sen)</span>
            <input v-model.number="form.price" type="number" min="0" class="input input-bordered w-full" />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Jumlah Beli Min.</span>
            <input v-model.number="form.minBuy" type="number" min="1" class="input input-bordered w-full" />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Jumlah Beli Maks.</span>
            <input v-model.number="form.maxBuy" type="number" min="1" class="input input-bordered w-full" />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Urutan</span>
            <input v-model.number="form.sort" type="number" class="input input-bordered w-full" />
          </label>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs text-base-content/60">Pratinjau harga:</span>
          <span class="text-sm font-medium">{{ formatCents(form.price || 0) }}</span>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Gambar Sampul (URL gambar)</span>
          <div class="flex gap-2">
            <input v-model="form.coverImage" class="input input-bordered w-full" placeholder="https://..." />
            <AppButton variant="outline" @click="showFilePicker = true">Pilih Gambar</AppButton>
          </div>
        </label>
        <div></div>
      </div>

      <div class="flex flex-col gap-1.5">
        <span class="label-text font-medium">Deskripsi Produk</span>
        <RichTextEditor v-model="form.description" />
      </div>

      <label class="flex flex-col gap-1.5">
        <span class="label-text font-medium">Catatan Pembelian</span>
        <textarea v-model="form.purchaseNote" class="textarea textarea-bordered w-full" rows="4"></textarea>
      </label>

      <div class="flex items-center gap-3">
        <AppButton variant="primary" :loading="saving" @click="handleSave">Simpan Produk</AppButton>
        <AppButton href="/admin/products" variant="ghost">Kembali ke Daftar</AppButton>
        <span v-if="saved" class="badge badge-success">Tersimpan</span>
        <span v-if="errorMessage" class="text-sm text-error">{{ errorMessage }}</span>
      </div>
    </div>
  </section>

  <FilePickerModal
    :show="showFilePicker"
    type-filter="image/"
    @close="showFilePicker = false"
    @select="handleFileSelect"
  />
</template>

<script setup lang="ts">
import { normalizeTelefuncError } from "../../../lib/app-error";
import { reactive, ref } from "vue";
import AppButton from "../../../components/AppButton.vue";
import FilePickerModal from "../../../components/FilePickerModal.vue";
import { formatCents } from "../../../lib/utils/money";
import RichTextEditor from "./RichTextEditor.vue";
import { onSaveProduct } from "./saveProduct.telefunc";
import { createProductFormState, type ProductFormState } from "./form";

const props = defineProps<{
  title: string;
  categories: Array<{ id: number; name: string }>;
  initialValue?: Partial<ProductFormState>;
}>();

const form = reactive(createProductFormState(props.initialValue));
const saving = ref(false);
const saved = ref(false);
const errorMessage = ref("");
const showFilePicker = ref(false);

async function handleSave() {
  saving.value = true;
  saved.value = false;
  errorMessage.value = "";

  try {
    const result = await onSaveProduct({
      id: form.id,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      name: form.name,
      slug: form.slug,
      subtitle: form.subtitle,
      coverImage: form.coverImage,
      description: form.description,
      price: form.price,
      status: form.status,
      deliveryType: form.deliveryType,
      fixedDeliveryContent: form.fixedDeliveryContent,
      manualDeliveryHint: form.manualDeliveryHint,
      physicalStock: form.physicalStock,
      minBuy: form.minBuy,
      maxBuy: form.maxBuy,
      sort: form.sort,
      purchaseNote: form.purchaseNote,
    });

    form.id = result.id;
    form.categoryId = result.categoryId ? String(result.categoryId) : "";
    form.name = result.name;
    form.slug = result.slug;
    form.subtitle = result.subtitle ?? "";
    form.coverImage = result.coverImage ?? "";
    form.description = result.description ?? "";
    form.price = result.price;
    form.status = result.status;
    form.deliveryType = result.deliveryType;
    form.fixedDeliveryContent = result.fixedDeliveryContent ?? "";
    form.manualDeliveryHint = result.manualDeliveryHint ?? "";
    form.physicalStock = result.physicalStock;
    form.minBuy = result.minBuy;
    form.maxBuy = result.maxBuy;
    form.sort = result.sort;
    form.purchaseNote = result.purchaseNote ?? "";
    saved.value = true;
  } catch (error) {
    errorMessage.value = normalizeTelefuncError(error, "Gagal menyimpan");
  } finally {
    saving.value = false;
  }
}

function handleFileSelect(url: string) {
  form.coverImage = url;
  showFilePicker.value = false;
}
</script>
