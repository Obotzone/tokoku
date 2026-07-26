export type EmailChannel = "API" | "SMTP" | "CLOUDFLARE";

export type EmailApiProvider = string;

export type EmailScene = "TEST" | "ORDER_PAID" | "DELIVERY_SUCCESS" | "DELIVERY_FAILED";

export interface EmailPushFlags {
  customerSendOrderPaidEmail: boolean;
  customerSendDeliverySuccessEmail: boolean;
  customerSendDeliveryFailedEmail: boolean;
  adminSendOrderPaidEmail: boolean;
  adminSendDeliverySuccessEmail: boolean;
  adminSendDeliveryFailedEmail: boolean;
}

export interface EmailApiConfigValue extends EmailPushFlags {
  id?: number;
  name?: string;
  provider: "API";
  isEnabled: boolean;
  apiProvider: EmailApiProvider;
  fromEmail: string;
  fromName?: string;
  replyTo?: string;
  apiBaseUrl: string;
  apiKey?: string;
  timeoutMs?: number;
}

export interface EmailSmtpConfigValue extends EmailPushFlags {
  id?: number;
  name?: string;
  provider: "SMTP";
  isEnabled: boolean;
  fromEmail: string;
  fromName?: string;
  replyTo?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpSecure?: boolean;
  smtpUsername?: string;
  smtpPassword?: string;
  smtpAuthType?: "plain" | "login" | "cram-md5";
}

export interface EmailCloudflareConfigValue extends EmailPushFlags {
  id?: number;
  name?: string;
  provider: "CLOUDFLARE";
  isEnabled: boolean;
  fromEmail: string;
  fromName?: string;
  replyTo?: string;
  cloudflareBindingName?: string;
  cloudflareDestinationAddress?: string;
  cloudflareAllowedDestinationAddresses?: string[];
}

export type EmailConfigValue = EmailApiConfigValue | EmailSmtpConfigValue | EmailCloudflareConfigValue;

export interface EmailTemplateValue {
  scene: EmailScene;
  name: string;
  subject: string;
  content: string;
  isEnabled: boolean;
}

export interface EmailTemplateVariable {
  name: string;
  description: string;
}

export const EMAIL_TEMPLATE_VARIABLES: Record<EmailScene, EmailTemplateVariable[]> = {
  TEST: [
    { name: "siteName", description: "Nama situs (dari pengaturan situs)" },
    { name: "sentAt", description: "Waktu pengiriman" },
    { name: "customContent", description: "Konten kustom" },
  ],
  ORDER_PAID: [
    { name: "siteName", description: "Nama situs (dari pengaturan situs)" },
    { name: "orderNo", description: "Nomor pesanan" },
    { name: "contactEmail", description: "Email pelanggan" },
    { name: "productName", description: "Nama produk" },
    { name: "amount", description: "Jumlah pesanan" },
    { name: "buyerNote", description: "Catatan pembeli" },
    { name: "queryUrl", description: "Alamat cek pesanan" },
    { name: "footerText", description: "Teks footer (dari pengaturan situs)" },
  ],
  DELIVERY_SUCCESS: [
    { name: "siteName", description: "Nama situs (dari pengaturan situs)" },
    { name: "orderNo", description: "Nomor pesanan" },
    { name: "contactEmail", description: "Email pelanggan" },
    { name: "productName", description: "Nama produk" },
    { name: "quantity", description: "Jumlah pembelian" },
    { name: "buyerNote", description: "Catatan pembeli" },
    { name: "deliveryItems", description: "Isi pengiriman" },
    { name: "queryUrl", description: "Alamat cek pesanan" },
    { name: "supportContact", description: "Kontak layanan pelanggan (dari pengaturan situs)" },
  ],
  DELIVERY_FAILED: [
    { name: "siteName", description: "Nama situs (dari pengaturan situs)" },
    { name: "orderNo", description: "Nomor pesanan" },
    { name: "contactEmail", description: "Email pelanggan" },
    { name: "productName", description: "Nama produk" },
    { name: "buyerNote", description: "Catatan pembeli" },
    { name: "errorMessage", description: "Alasan kegagalan" },
    { name: "queryUrl", description: "Alamat cek pesanan" },
    { name: "supportContact", description: "Kontak layanan pelanggan (dari pengaturan situs)" },
  ],
};

export interface EmailLogItem {
  id: number;
  provider: EmailChannel;
  apiProvider?: EmailApiProvider | null;
  scene: EmailScene;
  status: "SUCCESS" | "FAILED";
  toEmail: string;
  subject: string;
  messageId?: string | null;
  error?: string | null;
  triggeredBy?: string | null;
  createdAt: string;
}

export interface EmailOverviewMetric {
  label: string;
  value: string;
}

export interface EmailSendInput {
  toEmail: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
}

export interface EmailSendResult {
  messageId?: string;
  raw?: unknown;
}

export interface EmailProviderAdapter {
  send(input: EmailSendInput): Promise<EmailSendResult>;
}
