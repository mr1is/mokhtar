const PORTRAIT_CONTENT_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export const MAX_PORTRAIT_BYTES = 3 * 1024 * 1024;
export const MAX_PORTRAIT_BASE64_LENGTH = 4_200_000;

export type PortraitContentType = keyof typeof PORTRAIT_CONTENT_TYPES;

export function decodePortraitUpload(data: string, contentType: PortraitContentType) {
  const normalized = data.replace(/\s/g, "");
  const bytes = Buffer.from(normalized, "base64");
  const canonicalInput = normalized.replace(/=+$/, "");
  const canonicalBytes = bytes.toString("base64").replace(/=+$/, "");

  if (!bytes.length || canonicalInput !== canonicalBytes) throw new Error("ملف الصورة غير صالح.");
  if (bytes.length > MAX_PORTRAIT_BYTES) throw new Error("يجب ألا يتجاوز حجم الصورة 3 ميغابايت.");

  return { bytes, extension: PORTRAIT_CONTENT_TYPES[contentType] };
}

export function isPortraitContentType(value: string): value is PortraitContentType {
  return value in PORTRAIT_CONTENT_TYPES;
}
