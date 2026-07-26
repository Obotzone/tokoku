import { badRequestError } from "../app-error";
import { isEmail } from "./email";

export function validateOrderInput(input: {
  quantity?: number;
  contactValue?: string;
}) {
  if (!Number.isFinite(input.quantity) || (input.quantity ?? 0) < 1) {
    throw badRequestError("Jumlah pembelian tidak valid", "ORDER_QUANTITY_INVALID");
  }

  const contactValue = input.contactValue?.trim() || "";
  if (!contactValue) {
    throw badRequestError("Email kontak tidak boleh kosong", "CONTACT_EMAIL_REQUIRED");
  }

  if (!isEmail(contactValue)) {
    throw badRequestError("Format email kontak tidak valid", "CONTACT_EMAIL_INVALID");
  }

  return {
    contactValue,
  };
}
