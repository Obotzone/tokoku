import { badRequestError } from "../app-error";

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function validatePushFlags(input: {
  customerSendOrderPaidEmail?: boolean;
  customerSendDeliverySuccessEmail?: boolean;
  customerSendDeliveryFailedEmail?: boolean;
  adminSendOrderPaidEmail?: boolean;
  adminSendDeliverySuccessEmail?: boolean;
  adminSendDeliveryFailedEmail?: boolean;
}) {
  return {
    customerSendOrderPaidEmail: Boolean(input.customerSendOrderPaidEmail),
    customerSendDeliverySuccessEmail: Boolean(input.customerSendDeliverySuccessEmail),
    customerSendDeliveryFailedEmail: Boolean(input.customerSendDeliveryFailedEmail),
    adminSendOrderPaidEmail: Boolean(input.adminSendOrderPaidEmail),
    adminSendDeliverySuccessEmail: Boolean(input.adminSendDeliverySuccessEmail),
    adminSendDeliveryFailedEmail: Boolean(input.adminSendDeliveryFailedEmail),
  };
}

export function validateEmailConfigInput(input: any) {
  const provider = input.provider?.trim().toUpperCase() || "";
  if (!["API", "SMTP", "CLOUDFLARE"].includes(provider)) {
    throw badRequestError("Kategori konfigurasi email tidak valid", "EMAIL_CHANNEL_INVALID");
  }

  const fromEmail = input.fromEmail?.trim() || "";
  if (!fromEmail) {
    throw badRequestError("Email pengirim tidak boleh kosong", "EMAIL_FROM_REQUIRED");
  }

  if (!isEmail(fromEmail)) {
    throw badRequestError("Format email pengirim tidak valid", "EMAIL_FROM_INVALID");
  }

  const flags = validatePushFlags(input);

  if (provider === "API") {
    const apiProvider = input.apiProvider?.trim().toUpperCase() || "";
    if (!["BREVO", "RESEND"].includes(apiProvider)) {
      throw badRequestError("Penyedia API tidak valid", "EMAIL_API_PROVIDER_INVALID");
    }

    const apiBaseUrl = input.apiBaseUrl?.trim() || "";
    if (!apiBaseUrl) {
      throw badRequestError("Alamat API harus diisi", "EMAIL_API_BASE_URL_REQUIRED");
    }

    if (!(input.apiKey?.trim())) {
      throw badRequestError("API Key harus diisi", "EMAIL_API_KEY_REQUIRED");
    }

    return {
      provider: "API" as const,
      fromEmail,
      apiProvider: apiProvider,
      apiBaseUrl,
      ...flags,
    };
  }

  if (provider === "SMTP") {
    const smtpHost = input.smtpHost?.trim() || "";
    if (!smtpHost) {
      throw badRequestError("SMTP Host harus diisi", "SMTP_HOST_REQUIRED");
    }

    const smtpPort = Number(input.smtpPort || 0);
    if (!Number.isInteger(smtpPort) || smtpPort <= 0 || smtpPort > 65535) {
      throw badRequestError("Port yang valid harus diisi", "SMTP_PORT_INVALID");
    }

    if (!(input.smtpUsername?.trim())) {
      throw badRequestError("Nama pengguna harus diisi", "SMTP_USERNAME_REQUIRED");
    }

    if (!(input.smtpPassword?.trim())) {
      throw badRequestError("Kata sandi harus diisi", "SMTP_PASSWORD_REQUIRED");
    }

    return {
      provider: "SMTP" as const,
      fromEmail,
      smtpHost,
      smtpPort,
      ...flags,
    };
  }

  const bindingName = input.cloudflareBindingName?.trim() || "";
  if (!bindingName) {
    throw badRequestError("Nama Binding harus diisi", "CLOUDFLARE_BINDING_REQUIRED");
  }

  return {
    provider: "CLOUDFLARE" as const,
    fromEmail,
    cloudflareBindingName: bindingName,
    ...flags,
  };
}

export function validateEmailTemplateInput(input: {
  scene?: string;
  name?: string;
  subject?: string;
  content?: string;
}) {
  const scene = input.scene?.trim().toUpperCase() || "";
  if (!scene) {
    throw badRequestError("Skenario template tidak boleh kosong", "EMAIL_TEMPLATE_SCENE_REQUIRED");
  }

  const name = input.name?.trim() || "";
  if (!name) {
    throw badRequestError("Nama template tidak boleh kosong", "EMAIL_TEMPLATE_NAME_REQUIRED");
  }

  const subject = input.subject?.trim() || "";
  if (!subject) {
    throw badRequestError("Subjek email tidak boleh kosong", "EMAIL_TEMPLATE_SUBJECT_REQUIRED");
  }

  const content = input.content?.trim() || "";
  if (!content) {
    throw badRequestError("Isi email tidak boleh kosong", "EMAIL_TEMPLATE_CONTENT_REQUIRED");
  }

  return {
    scene,
    name,
    subject,
    content,
  };
}

export function validateTestEmailInput(input: {
  toEmail?: string;
  customContent?: string;
}) {
  const toEmail = input.toEmail?.trim() || "";
  if (!toEmail) {
    throw badRequestError("Email penerima uji tidak boleh kosong", "TEST_EMAIL_TO_REQUIRED");
  }

  if (!isEmail(toEmail)) {
    throw badRequestError("Format email penerima uji tidak valid", "TEST_EMAIL_TO_INVALID");
  }

  return {
    toEmail,
    customContent: input.customContent?.trim() || "",
  };
}
