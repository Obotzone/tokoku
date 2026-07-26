<template>
  <section class="card bg-base-100 shadow-sm">
    <div class="card-body space-y-6">
      <div>
        <h1 class="text-2xl font-bold">Pengaturan Keamanan</h1>
        <p class="mt-2 text-sm text-base-content/70">Kelola metode verifikasi login admin, kurangi risiko peretasan atau kebocoran kredensial.</p>
      </div>

      <div role="tablist" class="tabs tabs-bordered">
        <button
          role="tab"
          class="tab"
          :class="{ 'tab-active': activeTab === 'two-factor' }"
          type="button"
          @click="activeTab = 'two-factor'"
        >
          Verifikasi Dua Faktor
        </button>
        <button
          role="tab"
          class="tab"
          :class="{ 'tab-active': activeTab === 'turnstile' }"
          type="button"
          @click="activeTab = 'turnstile'"
        >
          Turnstile
        </button>
      </div>

      <div v-if="alert" role="alert" class="alert" :class="alert.className">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="h-6 w-6 shrink-0 stroke-current">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="alert.iconPath" />
        </svg>
        <span>{{ alert.message }}</span>
      </div>

      <div v-if="activeTab === 'two-factor'" class="space-y-6">
        <div v-if="!twoFactorState" class="rounded-box bg-base-200 p-4 text-sm text-base-content/70">
          Gagal mengambil pengaturan keamanan admin, silakan login ulang.
        </div>

        <template v-else>
          <div class="alert" :class="twoFactorState.twoFactorEnabled ? 'alert-success' : 'alert-warning'">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span v-if="twoFactorState.twoFactorEnabled">Verifikasi dua faktor aktif. Saat login admin, masukkan kode 6 digit dari aplikasi autentikator.</span>
            <span v-else>Verifikasi dua faktor belum aktif. Disarankan untuk mengikat aplikasi autentikator sebelum digunakan di produksi.</span>
          </div>

          <div v-if="!twoFactorState.twoFactorEnabled" class="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div class="space-y-4">
              <div>
                <h2 class="text-lg font-semibold">Ikat Aplikasi Autentikator</h2>
                <p class="mt-1 text-sm text-base-content/70">Gunakan Microsoft Authenticator, Google Authenticator, 1Password, atau aplikasi TOTP lainnya untuk memindai QR code.</p>
              </div>

              <div class="flex flex-wrap items-center gap-3">
                <AppButton variant="primary" :loading="setupLoading" @click="handleCreateSetup">Buat QR Code Ikatan</AppButton>
                <AppButton v-if="setup" variant="ghost" @click="clearSetup">Batalkan Ikatan</AppButton>
              </div>

              <div v-if="setup" class="space-y-4">
                <label class="flex flex-col gap-1.5">
                  <span class="label-text font-medium">Kunci Manual</span>
                  <input :value="setup.secret" class="input input-bordered w-full font-mono text-sm" readonly />
                </label>

                <label class="flex flex-col gap-1.5">
                  <span class="label-text font-medium">Kode Autentikator</span>
                  <input
                    v-model="enableForm.code"
                    inputmode="numeric"
                    autocomplete="one-time-code"
                    maxlength="6"
                    class="input input-bordered w-full"
                    placeholder="Masukkan kode 6 digit dari aplikasi"
                  />
                </label>

                <AppButton variant="success" :loading="enableLoading" :disabled="enableForm.code.length !== 6" @click="handleEnableTwoFactor">
                  Konfirmasi Aktifkan
                </AppButton>
              </div>
            </div>

            <div v-if="setup" class="rounded-box border border-base-300 bg-base-200 p-4">
              <div class="aspect-square w-full overflow-hidden rounded-box bg-white p-3">
                <img :src="quickChartQrUrl" alt="QR Code Verifikasi Dua Faktor" class="h-full w-full object-contain" />
              </div>
              <p class="mt-3 text-xs text-base-content/60">QR code dibuat oleh QuickChart; Anda juga dapat menggunakan kunci manual di sebelah kiri untuk menyelesaikan ikatan.</p>
            </div>
          </div>

          <div v-else class="space-y-4">
            <div class="rounded-box bg-base-200 p-4 text-sm text-base-content/70">
              Waktu Aktif: {{ twoFactorState.twoFactorEnabledAt ? formatDate(twoFactorState.twoFactorEnabledAt) : 'Tidak Diketahui' }}
            </div>

            <div class="grid gap-4 md:grid-cols-2">
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Kata Sandi Saat Ini</span>
                <input v-model="disableForm.currentPassword" type="password" class="input input-bordered w-full" placeholder="Masukkan kata sandi saat ini" />
              </label>
              <label class="flex flex-col gap-1.5">
                <span class="label-text font-medium">Kode Autentikator</span>
                <input
                  v-model="disableForm.code"
                  inputmode="numeric"
                  autocomplete="one-time-code"
                  maxlength="6"
                  class="input input-bordered w-full"
                  placeholder="Masukkan kode 6 digit"
                />
              </label>
            </div>

            <AppButton
              variant="danger"
              :loading="disableLoading"
              :disabled="!disableForm.currentPassword || disableForm.code.length !== 6"
              @click="handleDisableTwoFactor"
            >
              Nonaktifkan Verifikasi Dua Faktor
            </AppButton>
          </div>
        </template>
      </div>

      <div v-else class="space-y-6">
        <div class="alert" :class="turnstileEnabled ? 'alert-success' : 'alert-warning'">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span v-if="turnstileEnabled">Turnstile aktif - Halaman login menampilkan verifikasi manusia</span>
          <span v-else>Turnstile belum aktif - Silakan ikuti langkah konfigurasi di bawah</span>
        </div>

        <div class="divider"></div>

        <div class="space-y-6">
          <h2 class="text-lg font-semibold">Langkah Konfigurasi</h2>

          <div class="flex gap-4">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-content">1</div>
            <div class="flex-1 space-y-2">
              <h3 class="font-medium">Buat Situs Turnstile</h3>
              <p class="text-sm text-base-content/70">
                Kunjungi
                <a href="https://dash.cloudflare.com/turnstile" target="_blank" class="link link-primary">Cloudflare Dashboard -> Turnstile</a>
                buat situs, dapatkan dua kunci berikut:
              </p>
              <div class="mockup-code text-sm">
                <pre><code>TURNSTILE_SITE_KEY   = Site Key widget frontend</code></pre>
                <pre><code>TURNSTILE_SECRET_KEY = Secret Key verifikasi server</code></pre>
              </div>
            </div>
          </div>

          <div class="flex gap-4">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-content">2</div>
            <div class="flex-1 space-y-2">
              <h3 class="font-medium">Konfigurasi Variabel Lingkungan</h3>
              <p class="text-sm text-base-content/70">Gunakan perintah wrangler untuk mengkonfigurasi kunci ke Cloudflare Workers:</p>
              <div class="mockup-code text-sm">
                <pre data-prefix="$"><code>wrangler secret put TURNSTILE_SITE_KEY</code></pre>
                <pre data-prefix="$"><code>wrangler secret put TURNSTILE_SECRET_KEY</code></pre>
              </div>
              <div class="alert alert-info text-sm">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="h-5 w-5 shrink-0 stroke-current"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span>Saat pengembangan lokal, kedua variabel ini dapat dikonfigurasi langsung di file <code>.env</code>.</span>
              </div>
            </div>
          </div>

          <div class="flex gap-4">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-content">3</div>
            <div class="flex-1 space-y-2">
              <h3 class="font-medium">Selesai</h3>
              <p class="text-sm text-base-content/70">Setelah konfigurasi selesai, muat ulang halaman ini untuk melihat perubahan status. Halaman login admin akan otomatis menampilkan widget Turnstile dan memverifikasi di sisi server.</p>
            </div>
          </div>
        </div>

        <div class="divider"></div>

        <div class="space-y-3">
          <h2 class="text-lg font-semibold">Penjelasan Status</h2>
          <div class="overflow-x-auto">
            <table class="table table-sm">
              <thead>
                <tr>
                  <th>Status Konfigurasi</th>
                  <th>Perilaku</th>
                </tr>
              </thead>
              <tbody>
                <tr :class="{ 'bg-base-200': !turnstileEnabled }">
                  <td><span class="badge" :class="turnstileEnabled ? 'badge-ghost' : 'badge-warning'">Kedua variabel belum dikonfigurasi</span></td>
                  <td>Turnstile dinonaktifkan secara default, tidak mempengaruhi alur login yang ada</td>
                </tr>
                <tr :class="{ 'bg-base-200': turnstileEnabled }">
                  <td><span class="badge" :class="turnstileEnabled ? 'badge-success' : 'badge-ghost'">Kedua variabel sudah dikonfigurasi</span></td>
                  <td>Halaman login otomatis menampilkan widget Turnstile, server memverifikasi secara paksa</td>
                </tr>
                <tr>
                  <td><span class="badge badge-ghost">Hanya satu variabel dikonfigurasi</span></td>
                  <td>Sistem otomatis menganggap belum aktif, menghindari status setengah dikonfigurasi</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref, inject } from "vue";
import { useData } from "vike-vue/useData";
import AppButton from "../../../components/AppButton.vue";
import { normalizeTelefuncError } from "../../../lib/app-error";
import { SITE_TIMEZONE_KEY } from "../../../lib/utils/time";
import type { Data } from "./+data";
import { onCreateTwoFactorSetup, onDisableTwoFactor, onEnableTwoFactor } from "./twoFactor.telefunc";

const { turnstileEnabled, twoFactor } = useData<Data>();

const activeTab = ref<"two-factor" | "turnstile">("two-factor");
const twoFactorState = ref(twoFactor);
const setup = ref<null | { secret: string; otpauthUrl: string }>(null);
const setupLoading = ref(false);
const enableLoading = ref(false);
const disableLoading = ref(false);
const enableForm = reactive({ code: "" });
const disableForm = reactive({ currentPassword: "", code: "" });
const alert = ref<null | { className: string; iconPath: string; message: string }>(null);

const quickChartQrUrl = computed(() => {
  if (!setup.value) return "";
  const text = encodeURIComponent(setup.value.otpauthUrl);
  return `https://quickchart.io/qr?text=${text}&size=300&ecLevel=M`;
});

function setSuccess(message: string) {
  alert.value = {
    className: "alert-success",
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    message,
  };
}

function setError(message: string) {
  alert.value = {
    className: "alert-error",
    iconPath: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z",
    message,
  };
}

function clearSetup() {
  setup.value = null;
  enableForm.code = "";
  alert.value = null;
}

const securityTimezone = inject(SITE_TIMEZONE_KEY, "Asia/Shanghai");

function formatDate(value: string) {
  return new Date(value).toLocaleString("zh-CN", { timeZone: securityTimezone, hour12: false });
}

async function handleCreateSetup() {
  setupLoading.value = true;
  alert.value = null;

  try {
    setup.value = await onCreateTwoFactorSetup();
    enableForm.code = "";
  } catch (error) {
    setError(normalizeTelefuncError(error, "Gagal membuat QR code ikatan"));
  } finally {
    setupLoading.value = false;
  }
}

async function handleEnableTwoFactor() {
  if (!setup.value) return;
  enableLoading.value = true;
  alert.value = null;

  try {
    const result = await onEnableTwoFactor({ secret: setup.value.secret, code: enableForm.code });
    twoFactorState.value = {
      ...(twoFactorState.value ?? { username: "", twoFactorEnabled: false, twoFactorEnabledAt: null }),
      twoFactorEnabled: result.twoFactorEnabled,
      twoFactorEnabledAt: result.twoFactorEnabledAt,
    };
    setup.value = null;
    enableForm.code = "";
    setSuccess("Verifikasi dua faktor aktif. Saat login berikutnya, masukkan kode dari aplikasi autentikator.");
  } catch (error) {
    setError(normalizeTelefuncError(error, "Gagal mengaktifkan verifikasi dua faktor"));
  } finally {
    enableLoading.value = false;
  }
}

async function handleDisableTwoFactor() {
  disableLoading.value = true;
  alert.value = null;

  try {
    const result = await onDisableTwoFactor({
      currentPassword: disableForm.currentPassword,
      code: disableForm.code,
    });
    twoFactorState.value = {
      ...(twoFactorState.value ?? { username: "", twoFactorEnabled: true, twoFactorEnabledAt: null }),
      twoFactorEnabled: result.twoFactorEnabled,
      twoFactorEnabledAt: result.twoFactorEnabledAt,
    };
    disableForm.currentPassword = "";
    disableForm.code = "";
    setSuccess("Verifikasi dua faktor dinonaktifkan.");
  } catch (error) {
    setError(normalizeTelefuncError(error, "Gagal menonaktifkan verifikasi dua faktor"));
  } finally {
    disableLoading.value = false;
  }
}
</script>
