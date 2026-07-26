<template>
  <dialog class="modal modal-open" @click.self="$emit('close')">
    <div class="modal-box max-w-2xl w-full">
      <h3 class="font-bold text-lg mb-4">Konfigurasi Penyimpanan S3</h3>

      <div class="space-y-4">
        <!-- Endpoint -->
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Endpoint S3 <span class="text-error">*</span></span>
          <input
            v-model="form.endpoint"
            class="input input-bordered w-full"
            placeholder="https://s3.amazonaws.com"
          />
          <span class="text-xs text-base-content/50">
            Contoh: Cloudflare R2: https://&lt;account_id&gt;.r2.cloudflarestorage.com | AWS S3: https://s3.amazonaws.com
          </span>
        </label>

        <!-- Access Key -->
        <div class="grid gap-4 md:grid-cols-2">
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Access Key ID <span class="text-error">*</span></span>
            <input
              v-model="form.accessKeyId"
              class="input input-bordered w-full"
              placeholder="AKIAIOSFODNN7EXAMPLE"
            />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Secret Access Key <span class="text-error">*</span></span>
            <input
              v-model="form.secretAccessKey"
              type="password"
              class="input input-bordered w-full"
              placeholder="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
            />
          </label>
        </div>

        <!-- Bucket & Region -->
        <div class="grid gap-4 md:grid-cols-2">
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Nama Bucket <span class="text-error">*</span></span>
            <input
              v-model="form.bucketName"
              class="input input-bordered w-full"
              placeholder="my-bucket"
            />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Wilayah</span>
            <input
              v-model="form.region"
              class="input input-bordered w-full"
              placeholder="auto"
            />
          </label>
        </div>

        <!-- Public Domain -->
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Domain Publik (opsional)</span>
          <input
            v-model="form.publicDomain"
            class="input input-bordered w-full"
            placeholder="https://cdn.example.com"
          />
          <span class="text-xs text-base-content/50">
            Jika domain kustom atau CDN dikonfigurasi, file akan diakses melalui domain ini
          </span>
        </label>

        <!-- Path Prefix -->
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Awalan Path (opsional)</span>
          <input
            v-model="form.pathPrefix"
            class="input input-bordered w-full"
            placeholder="media"
          />
          <span class="text-xs text-base-content/50">
            File yang diunggah akan otomatis ditambahkan awalan ini, misalnya jika diisi media, file akan disimpan ke direktori media/
          </span>
        </label>

        <!-- Cache Control -->
        <label class="flex flex-col gap-1.5">
          <span class="label-text font-medium">Kebijakan Cache</span>
          <input
            v-model="form.cacheControl"
            class="input input-bordered w-full"
            placeholder="public, max-age=31536000, s-maxage=31536000, immutable"
            required
          />
          <span class="text-xs text-base-content/50">
            Header Cache-Control, digunakan untuk caching Cloudflare. Default: cache tidak berubah selama 1 tahun
          </span>
        </label>
      </div>

      <!-- Error -->
      <div v-if="error" class="alert alert-error mt-4">
        <span class="text-sm">{{ error }}</span>
      </div>

      <!-- Test Result -->
      <div v-if="testResult" class="mt-4" :class="testResult.ok ? 'text-success' : 'text-error'">
        <p class="text-sm">{{ testResult.message }}</p>
      </div>

      <!-- Actions -->
      <div class="modal-action">
        <AppButton variant="outline" :loading="testing" @click="handleTest">Uji Koneksi</AppButton>
        <div class="flex-1"></div>
        <button class="btn" @click="$emit('close')">Batal</button>
        <AppButton variant="primary" :loading="saving" @click="handleSave">Simpan Konfigurasi</AppButton>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button @click="$emit('close')">Tutup</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
import { reactive, ref } from "vue";
import AppButton from "../../../../components/AppButton.vue";
import { normalizeTelefuncError } from "../../../../lib/app-error";
import { onTestS3Connection } from "../testS3Connection.telefunc";
import type { S3ConfigInput } from "../../../../modules/media/types";

const props = defineProps<{
  config: {
    endpoint: string;
    accessKeyId: string;
    secretAccessKey: string;
    bucketName: string;
    region: string;
    publicDomain: string | null;
    pathPrefix: string | null;
    cacheControl: string;
  } | null;
  saving: boolean;
  error: string;
}>();

const emit = defineEmits<{
  close: [];
  save: [input: S3ConfigInput];
}>();

const form = reactive({
  endpoint: props.config?.endpoint || "",
  accessKeyId: props.config?.accessKeyId || "",
  secretAccessKey: props.config?.secretAccessKey || "",
  bucketName: props.config?.bucketName || "",
  region: props.config?.region || "auto",
  publicDomain: props.config?.publicDomain || "",
  pathPrefix: props.config?.pathPrefix || "",
  cacheControl: props.config?.cacheControl || "public, max-age=31536000, s-maxage=31536000, immutable",
});

function handleSave() {
  emit("save", {
    endpoint: form.endpoint,
    accessKeyId: form.accessKeyId,
    secretAccessKey: form.secretAccessKey,
    bucketName: form.bucketName,
    region: form.region,
    publicDomain: form.publicDomain || undefined,
    pathPrefix: form.pathPrefix || undefined,
    cacheControl: form.cacheControl,
  });
}

const testing = ref(false);
const testResult = ref<{ ok: boolean; message: string } | null>(null);

async function handleTest() {
  testing.value = true;
  testResult.value = null;

  try {
    const result = await onTestS3Connection({
      endpoint: form.endpoint,
      accessKeyId: form.accessKeyId,
      secretAccessKey: form.secretAccessKey,
      bucketName: form.bucketName,
      region: form.region,
      publicDomain: form.publicDomain || undefined,
      pathPrefix: form.pathPrefix || undefined,
      cacheControl: form.cacheControl,
    });
    testResult.value = result;
  } catch (error) {
    testResult.value = { ok: false, message: normalizeTelefuncError(error, "Uji gagal") };
  } finally {
    testing.value = false;
  }
}
</script>
