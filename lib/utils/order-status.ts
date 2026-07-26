export function getOrderStatusLabel(status: string) {
  switch (status) {
    case "PENDING":
      return "Menunggu";
    case "PAID":
      return "Dibayar";
    case "DELIVERED":
      return "Terkirim";
    case "CLOSED":
      return "Ditutup";
    case "FAILED":
      return "Gagal";
    default:
      return status;
  }
}

export function getPaymentStatusLabel(status: string) {
  switch (status) {
    case "UNPAID":
      return "Belum Dibayar";
    case "PAID":
      return "Dibayar";
    case "FAILED":
      return "Pembayaran Gagal";
    default:
      return status;
  }
}

export function getDeliveryStatusLabel(status: string) {
  switch (status) {
    case "NOT_DELIVERED":
      return "Belum Dikirim";
    case "DELIVERED":
      return "Terkirim";
    case "FAILED":
      return "Pengiriman Gagal";
    default:
      return status;
  }
}

export function getPaymentProviderLabel(provider: string) {
  switch (provider) {
    case "EPAY":
      return "Epay";
    case "ALIPAY":
      return "Alipay";
    case "ALIPAY_FACE":
      return "Alipay Face";
    case "STRIPE":
      return "Stripe";
    case "BEPUSDT":
      return "BEpusdt";
    case "FREE_PAY":
      return "Gratis";
    default:
      return provider;
  }
}

export function getOrderStatusType(status: string): "warning" | "success" | "primary" | "danger" | "default" {
  switch (status) {
    case "PENDING": return "warning";
    case "PAID": return "success";
    case "DELIVERED": return "success";
    case "CLOSED": return "default";
    case "FAILED": return "danger";
    default: return "default";
  }
}

export function getPaymentStatusType(status: string): "warning" | "success" | "danger" | "default" {
  switch (status) {
    case "UNPAID": return "warning";
    case "PAID": return "success";
    case "FAILED": return "danger";
    default: return "default";
  }
}

export function getDeliveryStatusType(status: string): "warning" | "success" | "danger" | "default" {
  switch (status) {
    case "NOT_DELIVERED": return "warning";
    case "DELIVERED": return "success";
    case "FAILED": return "danger";
    default: return "default";
  }
}

export function getVerifyStatusLabel(status: string) {
  switch (status) {
    case "PENDING":
      return "Menunggu Verifikasi";
    case "VERIFIED":
      return "Terverifikasi";
    case "FAILED":
      return "Verifikasi Gagal";
    default:
      return status;
  }
}

