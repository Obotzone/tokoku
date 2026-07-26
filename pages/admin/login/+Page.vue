<template>
  <div class="flex min-h-screen items-center justify-center bg-base-200 px-4">
    <section class="card w-full max-w-md bg-base-100 shadow-sm">
      <div class="card-body space-y-4">
        <div>
          <p class="text-sm uppercase tracking-[0.2em] text-primary">EdgeKey Admin</p>
          <h1 class="text-2xl font-bold">Login Admin</h1>
        </div>
        <p class="text-sm text-base-content/70">
          Gunakan akun admin untuk login dan mengelola produk, stok, pesanan, serta konfigurasi pembayaran。
        </p>
        <div v-if="errorMsg" class="alert alert-error text-sm">{{ errorMsg }}</div>
        <div v-else-if="turnstileConfigError" class="alert alert-warning text-sm">{{ turnstileConfigError }}</div>
        <form class="space-y-4" method="post" :action="formAction">
          <input type="hidden" name="csrfToken" :value="csrfToken" />
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Nama Pengguna</span>
            <input name="username" class="input input-bordered w-full" placeholder="admin" required />
          </label>
          <label class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Kata Sandi</span>
            <input name="password" type="password" class="input input-bordered w-full" placeholder="Masukkan kata sandi" required />
          </label>
          <label v-if="showTwoFactorCode" class="flex flex-col gap-1.5">
            <span class="label-text font-medium">Kode Autentikasi Dua Faktor</span>
            <input
              name="twoFactorCode"
              inputmode="numeric"
              autocomplete="one-time-code"
              pattern="[0-9]{6}"
              maxlength="6"
              class="input input-bordered w-full"
              placeholder="Masukkan kode 6 digit dari aplikasi autentikator"
              required
            />
          </label>
          <div v-if="turnstileEnabled" class="space-y-2">
            <div
              ref="turnstileContainerRef"
              class="cf-turnstile"
              :data-sitekey="turnstileSiteKey"
              :data-action="turnstileAction"
              data-theme="auto"
            ></div>
            <p class="text-xs text-base-content/60">Selesaikan verifikasi manusia terlebih dahulu sebelum login。</p>
          </div>
          <AppButton type="submit" variant="primary" :loading="loading" :disabled="submitDisabled" block>
            Login Admin
          </AppButton>
        </form>
        <div class="rounded-box bg-base-200 p-3 text-xs text-base-content/70">
          Setelah inisialisasi pertama, segera ke“Profil Saya”untuk mengubah kata sandi admin.
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import AppButton from "../../../components/AppButton.vue";

declare global {
  interface Window {
    turnstile?: {
      render: (container: string | HTMLElement, options: Record<string, unknown>) => string;
      remove: (widgetId: string) => void;
      reset: (widgetId?: string) => void;
    };
  }
}

type TurnstileConfigResponse = {
  enabled?: boolean;
  siteKey?: string | null;
  action?: string | null;
};

type TwoFactorConfigResponse = {
  enabled?: boolean;
};

const csrfToken = ref("");
const loading = ref(true);
const errorMsg = ref("");
const turnstileConfigError = ref("");
const turnstileEnabled = ref(false);
const turnstileSiteKey = ref("");
const turnstileAction = ref("admin_login");
const turnstileToken = ref("");
const turnstileWidgetId = ref<string | null>(null);
const turnstileContainerRef = ref<HTMLElement | null>(null);
const redirectPath = ref("/admin");
const showTwoFactorCode = ref(false);

const ERROR_MAP: Record<string, string> = {
  CredentialsSignin: "Nama pengguna atau kata sandi salah",
  password_upgrade_failed: "Login berhasil tetapi upgrade kata sandi gagal, reset kata sandi lalu coba lagi",
  turnstile_required: "Selesaikan verifikasi manusia terlebih dahulu",
  turnstile_invalid: "Verifikasi manusia tidak lulus, coba lagi",
  turnstile_invalid_action: "Hasil verifikasi abnormal, segarkan halaman lalu coba lagi",
  two_factor_required: "Akun memiliki autentikasi dua faktor aktif, masukkan kode lalu login ulang",
  two_factor_invalid: "Kode autentikasi dua faktor salah, coba lagi",
  two_factor_config_invalid: "Konfigurasi autentikasi dua faktor abnormal, hubungi admin",
  AUTH_RATE_LIMITED: "Login terlalu sering, coba lagi nanti",
};

const formAction = computed(() => `/api/auth/callback/credentials?callbackUrl=${encodeURIComponent(redirectPath.value)}`);
const submitDisabled = computed(() => !csrfToken.value || (turnstileEnabled.value && !turnstileToken.value));

function ensureTurnstileScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.turnstile) {
      resolve();
      return;
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-turnstile-script="true"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("TURNSTILE_SCRIPT_LOAD_FAILED")), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.dataset.turnstileScript = "true";
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error("TURNSTILE_SCRIPT_LOAD_FAILED")), { once: true });
    document.head.appendChild(script);
  });
}

function renderTurnstileWidget() {
  if (!turnstileEnabled.value || !turnstileSiteKey.value || !turnstileContainerRef.value || !window.turnstile) {
    return;
  }

  if (turnstileWidgetId.value) {
    window.turnstile.remove(turnstileWidgetId.value);
    turnstileWidgetId.value = null;
  }

  turnstileWidgetId.value = window.turnstile.render(turnstileContainerRef.value, {
    sitekey: turnstileSiteKey.value,
    action: turnstileAction.value,
    callback(token: unknown) {
      turnstileToken.value = typeof token === "string" ? token : "";
    },
    "expired-callback"() {
      turnstileToken.value = "";
    },
    "error-callback"() {
      turnstileToken.value = "";
      turnstileConfigError.value = "Gagal memuat verifikasi manusia, segarkan halaman lalu coba lagi";
    },
  });
}

async function loadPageData() {
  const params = new URLSearchParams(window.location.search);
  redirectPath.value = params.get("redirect") || "/admin";
  const code = params.get("code") ?? params.get("error");
  if (code) {
    errorMsg.value = ERROR_MAP[code] ?? "Login gagal, coba lagi";
    showTwoFactorCode.value = code === "two_factor_required" || code === "two_factor_invalid";
  }

  const [csrfResponse, turnstileResponse, twoFactorResponse] = await Promise.all([
    fetch("/api/auth/csrf", { credentials: "same-origin" }),
    fetch("/api/turnstile/config", { credentials: "same-origin" }),
    fetch("/api/auth/two-factor-config", { credentials: "same-origin" }),
  ]);

  const csrfData = (await csrfResponse.json()) as { csrfToken?: string };
  csrfToken.value = csrfData.csrfToken ?? "";

  const turnstileData = (await turnstileResponse.json()) as TurnstileConfigResponse;
  turnstileEnabled.value = Boolean(turnstileData.enabled && turnstileData.siteKey);
  turnstileSiteKey.value = turnstileData.siteKey ?? "";
  turnstileAction.value = turnstileData.action || "admin_login";

  const twoFactorData = (await twoFactorResponse.json()) as TwoFactorConfigResponse;
  showTwoFactorCode.value = showTwoFactorCode.value || Boolean(twoFactorData.enabled);

  if (turnstileEnabled.value) {
    await ensureTurnstileScript();
    renderTurnstileWidget();
  }
}

onMounted(async () => {
  try {
    await loadPageData();
  } catch {
    turnstileConfigError.value = "Gagal inisialisasi halaman login, segarkan halaman lalu coba lagi";
  } finally {
    loading.value = false;
  }
});

onBeforeUnmount(() => {
  if (turnstileWidgetId.value && window.turnstile) {
    window.turnstile.remove(turnstileWidgetId.value);
  }
});
</script>
