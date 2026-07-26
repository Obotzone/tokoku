<template>
  <section class="card bg-base-100 shadow-sm">
    <div class="card-body space-y-4">
      <div class="flex items-center justify-between gap-4 max-md:flex-col max-md:items-start">
        <div>
          <h1 class="text-2xl font-bold">Pengaturan Situs</h1>
          <p class="text-sm text-base-content/70">Kelola nama situs, pengumuman, kontak CS, dan tips pemesanan.</p>
        </div>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Nama Situs</span>
          <input v-model="form.siteName" class="input input-bordered w-full" />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Subjudul</span>
          <input v-model="form.siteSubtitle" class="input input-bordered w-full" />
        </label>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Alamat Website</span>
          <input v-model="form.siteUrl" class="input input-bordered w-full" placeholder="https://example.com" />
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Zona Waktu Situs</span>
          <select v-model="form.timezone" class="select select-bordered w-full">
            <option v-for="tz in timezones" :key="tz.value" :value="tz.value">{{ tz.label }}</option>
          </select>
          <span class="text-xs text-base-content/50">Mempengaruhi titik batas tanggal pada statistik &quot;Pesanan Hari Ini&quot; di admin</span>
        </label>
      </div>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Favicon Situs (ico & png)</span>
          <div class="flex gap-2">
            <input v-model="form.logoIcon" class="input input-bordered w-full" placeholder="https://example.com/favicon.ico" />
            <AppButton variant="outline" @click="openFilePicker('favicon')">Pilih Gambar</AppButton>
          </div>
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">URL Logo Situs</span>
          <div class="flex gap-2">
            <input v-model="form.logo" class="input input-bordered w-full" placeholder="https://example.com/logo.png" />
            <AppButton variant="outline" @click="openFilePicker('logo')">Pilih Gambar</AppButton>
          </div>
        </label>
      </div>

      <label class="flex flex-col gap-1.5">
        <span class="label-text font-medium">Pengumuman Beranda</span>
        <textarea v-model="form.notice" class="textarea textarea-bordered w-full" rows="4"></textarea>
      </label>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Kontak Layanan Pelanggan</span>
          <textarea v-model="form.supportContact" class="textarea textarea-bordered w-full" rows="3" placeholder="Format: Teks|Tautan (tanpa tautan langsung isi teks)&#10;Contoh: Hubungi CS|https://t.me/123&#10;Contoh: Dukungan Email|mailto:support@example.com"></textarea>
          <span class="text-xs text-base-content/50">Satu baris per entri. Teks biasa langsung diisi; untuk tautan gunakan | sebagai pemisah, format: Teks Tampilan|URL</span>
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Teks Footer</span>
          <textarea v-model="form.footerText" class="textarea textarea-bordered w-full" rows="2" placeholder="© 2026 xxxx Hak Cipta Dilindungi"></textarea>
        </label>
      </div>

      <label class="flex flex-col gap-1.5">
        <span class="label-text font-medium">Tips Pemesanan</span>
        <textarea v-model="form.orderNotice" class="textarea textarea-bordered w-full" rows="4"></textarea>
      </label>

      <div class="divider">Kode Kustom</div>

      <div class="grid gap-4 md:grid-cols-2">
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Kode Header (head)</span>
          <textarea v-model="form.headCode" class="textarea textarea-bordered w-full font-mono text-sm" rows="6" placeholder="&lt;meta name=&quot;...&quot; content=&quot;...&quot;&gt;
&lt;script&gt;...&lt;/script&gt;"></textarea>
          <span class="text-xs text-base-content/50">Disuntikkan ke dalam tag &lt;head&gt;, dapat digunakan untuk menambahkan kode analitik, tag Meta, dll</span>
        </label>
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Kode Footer (body)</span>
          <textarea v-model="form.footerCode" class="textarea textarea-bordered w-full font-mono text-sm" rows="6" placeholder="&lt;script&gt;...&lt;/script&gt;
&lt;div&gt;...&lt;/div&gt;"></textarea>
          <span class="text-xs text-base-content/50">Disuntikkan sebelum tag &lt;/body&gt;, dapat digunakan untuk menambahkan plugin CS, skrip JS, dll</span>
        </label>
      </div>

      <div class="flex items-center gap-3">
        <AppButton variant="primary" :loading="saving" @click="handleSave">Simpan Pengaturan</AppButton>
        <span v-if="saved" class="text-sm text-success">✓ Tersimpan</span>
        <span v-if="errorMessage" class="text-sm text-error">{{ errorMessage }}</span>
      </div>
    </div>
  </section>
  
  <!-- 文件选择弹窗 -->
  <FilePickerModal
    :show="showFilePicker"
    :type-filter="filePickerTypeFilter"
    @close="showFilePicker = false"
    @select="handleFileSelect"
  />
</template>

<script setup lang="ts">
import AppButton from "../../../components/AppButton.vue";
import FilePickerModal from "../../../components/FilePickerModal.vue";
import { normalizeTelefuncError } from "../../../lib/app-error";
import { reactive, ref } from "vue";
import { useData } from "vike-vue/useData";
import { onSaveSiteSettings } from "./saveSiteSettings.telefunc";
import type { Data } from "./+data";

const { site } = useData<Data>();

const form = reactive({
  siteName: site.siteName,
  siteUrl: site.siteUrl ?? "",
  siteSubtitle: site.siteSubtitle ?? "",
  logoIcon: site.logoIcon ?? "",
  logo: site.logo ?? "",
  notice: site.notice ?? "",
  supportContact: site.supportContact ?? "",
  footerText: site.footerText ?? "",
  orderNotice: site.orderNotice ?? "",
  headCode: site.headCode ?? "",
  footerCode: site.footerCode ?? "",
  timezone: site.timezone ?? "Asia/Shanghai",
});

const timezones = [
  { value: "Etc/GMT+12", label: "UTC-12" },
  { value: "Pacific/Pago_Pago", label: "Pasifik/Pago Pago (UTC-11)" },
  { value: "Pacific/Honolulu", label: "Pasifik/Honolulu (UTC-10)" },
  { value: "Pacific/Marquesas", label: "Pasifik/Marquesas (UTC-9:30)" },
  { value: "America/Anchorage", label: "Amerika/Anchorage (UTC-9)" },
  { value: "America/Los_Angeles", label: "Amerika/Los Angeles (UTC-8)" },
  { value: "America/Denver", label: "Amerika/Denver (UTC-7)" },
  { value: "America/Chicago", label: "Amerika/Chicago (UTC-6)" },
  { value: "America/New_York", label: "Amerika/New York (UTC-5)" },
  { value: "America/Caracas", label: "Amerika/Caracas (UTC-4:30)" },
  { value: "America/Halifax", label: "Amerika/Halifax (UTC-4)" },
  { value: "America/St_Johns", label: "Amerika/St Johns (UTC-3:30)" },
  { value: "America/Sao_Paulo", label: "Amerika/Sao Paulo (UTC-3)" },
  { value: "Atlantic/South_Georgia", label: "Atlantik/South Georgia (UTC-2)" },
  { value: "Atlantic/Azores", label: "Atlantik/Azores (UTC-1)" },
  { value: "UTC", label: "UTC" },
  { value: "Europe/Berlin", label: "Eropa/Berlin (UTC+1)" },
  { value: "Europe/Athens", label: "Eropa/Athens (UTC+2)" },
  { value: "Europe/Moscow", label: "Eropa/Moskow (UTC+3)" },
  { value: "Asia/Tehran", label: "Asia/Tehran (UTC+3:30)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (UTC+4)" },
  { value: "Asia/Kabul", label: "Asia/Kabul (UTC+4:30)" },
  { value: "Asia/Karachi", label: "Asia/Karachi (UTC+5)" },
  { value: "Asia/Kolkata", label: "Asia/Kolkata (UTC+5:30)" },
  { value: "Asia/Kathmandu", label: "Asia/Kathmandu (UTC+5:45)" },
  { value: "Asia/Dhaka", label: "Asia/Dhaka (UTC+6)" },
  { value: "Asia/Yangon", label: "Asia/Yangon (UTC+6:30)" },
  { value: "Asia/Bangkok", label: "Asia/Bangkok (UTC+7)" },
  { value: "Asia/Shanghai", label: "Asia/Shanghai (UTC+8)" },
  { value: "Australia/Eucla", label: "Australia/Eucla (UTC+8:45)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (UTC+9)" },
  { value: "Australia/Adelaide", label: "Australia/Adelaide (UTC+9:30)" },
  { value: "Australia/Sydney", label: "Australia/Sydney (UTC+10)" },
  { value: "Australia/Lord_Howe", label: "Australia/Lord Howe (UTC+10:30)" },
  { value: "Pacific/Noumea", label: "Pasifik/Noumea (UTC+11)" },
  { value: "Pacific/Auckland", label: "Pasifik/Auckland (UTC+12)" },
  { value: "Pacific/Chatham", label: "Pasifik/Chatham (UTC+12:45)" },
  { value: "Pacific/Tongatapu", label: "Pasifik/Tongatapu (UTC+13)" },
  { value: "Pacific/Kiritimati", label: "Pasifik/Kiritimati (UTC+14)" },
];

const saving = ref(false);
const saved = ref(false);
const errorMessage = ref("");
const showFilePicker = ref(false);
const filePickerTypeFilter = ref("");
const currentPickerTarget = ref<"" | "logo" | "favicon">("");

async function handleSave() {
  saving.value = true;
  saved.value = false;
  errorMessage.value = "";

  try {
    const result = await onSaveSiteSettings({ ...form });
    form.siteName = result.siteName;
    form.siteUrl = result.siteUrl ?? "";
    form.siteSubtitle = result.siteSubtitle ?? "";
    form.logoIcon = result.logoIcon ?? "";
    form.logo = result.logo ?? "";
    form.notice = result.notice ?? "";
    form.supportContact = result.supportContact ?? "";
    form.footerText = result.footerText ?? "";
    form.orderNotice = result.orderNotice ?? "";
    form.headCode = result.headCode ?? "";
    form.footerCode = result.footerCode ?? "";
    form.timezone = result.timezone ?? "Asia/Shanghai";
    saved.value = true;
  } catch (error) {
    errorMessage.value = normalizeTelefuncError(error, "Gagal menyimpan");
  } finally {
    saving.value = false;
  }
}

function openFilePicker(target: "logo" | "favicon") {
  currentPickerTarget.value = target;
  filePickerTypeFilter.value = "image/";
  showFilePicker.value = true;
}

function handleFileSelect(url: string) {
  if (currentPickerTarget.value === "logo") {
    form.logo = url;
  } else if (currentPickerTarget.value === "favicon") {
    form.logoIcon = url;
  }
  showFilePicker.value = false;
}
</script>
