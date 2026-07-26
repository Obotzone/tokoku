import { badRequestError } from "../app-error";

export function validateCategoryInput(input: {
  name?: string;
  slug?: string;
  sort?: number;
}) {
  const name = input.name?.trim() || "";
  if (!name) {
    throw badRequestError("Nama kategori tidak boleh kosong", "CATEGORY_NAME_REQUIRED");
  }

  if (input.sort !== undefined && !Number.isFinite(input.sort)) {
    throw badRequestError("Urutan kategori harus berupa angka", "CATEGORY_SORT_INVALID");
  }

  return {
    name,
    slug: input.slug?.trim() || "",
    sort: input.sort,
  };
}
