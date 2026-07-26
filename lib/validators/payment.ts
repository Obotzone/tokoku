import { badRequestError } from "../app-error";

export function validatePaymentConfigInput(input: {
  name?: string;
  baseUrl?: string;
  provider: string;
  isEnabled?: boolean;
  appSecret?: string;
  pid?: string;
  key?: string;
  alipayAppId?: string;
  alipayPrivateKey?: string;
  alipayPublicKey?: string;
}) {
  const name = input.name?.trim() || "";
  if (!name) {
    throw badRequestError("Nama metode pembayaran tidak boleh kosong", "PAYMENT_NAME_REQUIRED");
  }

  const baseUrl = input.baseUrl?.trim() || "";
  if (input.isEnabled !== false && !baseUrl) {
    throw badRequestError("Saat mengaktifkan metode pembayaran, alamat gateway harus diisi", "PAYMENT_BASE_URL_REQUIRED");
  }

  if (input.provider === "BEPUSDT" && input.isEnabled !== false && !(input.appSecret?.trim())) {
    throw badRequestError("Saat mengaktifkan BEpusdt, App Secret harus diisi", "BEPUSDT_APP_SECRET_REQUIRED");
  }

  if (input.provider === "EPAY" && input.isEnabled !== false) {
    if (!(input.pid?.trim())) {
      throw badRequestError("Saat mengaktifkan Epay, PID harus diisi", "EPAY_PID_REQUIRED");
    }
    if (!(input.key?.trim())) {
      throw badRequestError("Saat mengaktifkan Epay, Key harus diisi", "EPAY_KEY_REQUIRED");
    }
  }

  if ((input.provider === "ALIPAY" || input.provider === "ALIPAY_FACE") && input.isEnabled !== false) {
    if (!(input.alipayAppId?.trim())) {
      throw badRequestError("Saat mengaktifkan Alipay, App ID harus diisi", "ALIPAY_APP_ID_REQUIRED");
    }
    if (!(input.alipayPrivateKey?.trim())) {
      throw badRequestError("Saat mengaktifkan Alipay, kunci privat aplikasi harus diisi", "ALIPAY_PRIVATE_KEY_REQUIRED");
    }
    if (!(input.alipayPublicKey?.trim())) {
      throw badRequestError("Saat mengaktifkan Alipay, kunci publik Alipay harus diisi", "ALIPAY_PUBLIC_KEY_REQUIRED");
    }
  }

  return {
    name,
    baseUrl,
  };
}
