import { badRequestError } from "../app-error";

export function validateSiteSettingsInput(input: {
  siteName?: string;
  siteUrl?: string | null;
}) {
  const siteName = input.siteName?.trim() || "";
  if (!siteName) {
    throw badRequestError("Nama situs tidak boleh kosong", "SITE_NAME_REQUIRED");
  }

  const siteUrl = input.siteUrl?.trim() || "";
  if (!siteUrl) {
    throw badRequestError("Alamat website tidak boleh kosong", "SITE_URL_REQUIRED");
  }

  let normalizedSiteUrl = siteUrl;
  try {
    normalizedSiteUrl = new URL(siteUrl).toString().replace(/\/+$/, "");
  } catch {
    throw badRequestError("Format alamat website tidak valid, isi alamat http(s) yang lengkap", "SITE_URL_INVALID");
  }

  return {
    siteName,
    siteUrl: normalizedSiteUrl,
  };
}
