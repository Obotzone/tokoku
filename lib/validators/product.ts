import { badRequestError } from "../app-error";

export function validateProductInput(input: {
  name?: string;
  price?: number;
  minBuy?: number;
  maxBuy?: number;
  deliveryType?: string;
  fixedDeliveryContent?: string;
}) {
  const name = input.name?.trim() || "";
  if (!name) {
    throw badRequestError("Nama produk tidak boleh kosong", "PRODUCT_NAME_REQUIRED");
  }

  if (!Number.isFinite(input.price) || (input.price ?? -1) < 0) {
    throw badRequestError("Harga produk tidak valid", "PRODUCT_PRICE_INVALID");
  }

  if (!Number.isFinite(input.minBuy) || (input.minBuy ?? 0) < 1) {
    throw badRequestError("Jumlah pembelian minimum harus >= 1", "PRODUCT_MIN_BUY_INVALID");
  }

  if (!Number.isFinite(input.maxBuy) || (input.maxBuy ?? 0) < (input.minBuy ?? 1)) {
    throw badRequestError("Jumlah pembelian maksimum tidak boleh kurang dari minimum", "PRODUCT_MAX_BUY_INVALID");
  }

  const deliveryType = input.deliveryType || "CARD_AUTO";
  if (!["CARD_AUTO", "FIXED_CARD", "MANUAL", "EXPRESS"].includes(deliveryType)) {
    throw badRequestError("Metode pengiriman tidak valid", "PRODUCT_DELIVERY_TYPE_INVALID");
  }

  const fixedDeliveryContent = input.fixedDeliveryContent?.trim() || "";
  if (deliveryType === "FIXED_CARD" && !fixedDeliveryContent) {
    throw badRequestError("Pengiriman otomatis konten tetap harus diisi", "PRODUCT_FIXED_CONTENT_REQUIRED");
  }

  return {
    name,
    deliveryType: deliveryType as "CARD_AUTO" | "FIXED_CARD" | "MANUAL" | "EXPRESS",
    fixedDeliveryContent,
  };
}
