const PORTRAIT_CONTENT_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

const DOCUMENT_CONTENT_TYPES = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

const RESUME_CONTENT_TYPES = {
  "application/pdf": "pdf",
} as const;

export const MAX_PORTRAIT_BYTES = 3 * 1024 * 1024;
export const MAX_PORTRAIT_BASE64_LENGTH = 4_200_000;
export const MAX_DOCUMENT_BYTES = 8 * 1024 * 1024;
export const MAX_DOCUMENT_BASE64_LENGTH = 11_300_000;

export type PortraitContentType = keyof typeof PORTRAIT_CONTENT_TYPES;
export type DocumentContentType = keyof typeof DOCUMENT_CONTENT_TYPES;
export type ResumeContentType = keyof typeof RESUME_CONTENT_TYPES;

function decodeBase64Upload(data: string, maxBytes: number, invalidMessage: string, tooLargeMessage: string) {
  const normalized = data.replace(/\s/g, "");
  const bytes = Buffer.from(normalized, "base64");
  const canonicalInput = normalized.replace(/=+$/, "");
  const canonicalBytes = bytes.toString("base64").replace(/=+$/, "");

  if (!bytes.length || canonicalInput !== canonicalBytes) throw new Error(invalidMessage);
  if (bytes.length > maxBytes) throw new Error(tooLargeMessage);

  return bytes;
}

export function decodePortraitUpload(data: string, contentType: PortraitContentType) {
  const bytes = decodeBase64Upload(data, MAX_PORTRAIT_BYTES, "ملف الصورة غير صالح.", "يجب ألا يتجاوز حجم الصورة 3 ميغابايت.");
  return { bytes, extension: PORTRAIT_CONTENT_TYPES[contentType] };
}

export function isPortraitContentType(value: string): value is PortraitContentType {
  return value in PORTRAIT_CONTENT_TYPES;
}

export function decodeDocumentUpload(data: string, contentType: DocumentContentType) {
  const bytes = decodeBase64Upload(data, MAX_DOCUMENT_BYTES, "ملف الوثيقة غير صالح.", "يجب ألا يتجاوز حجم الملف 8 ميغابايت.");
  return { bytes, extension: DOCUMENT_CONTENT_TYPES[contentType] };
}

export function isDocumentContentType(value: string): value is DocumentContentType {
  return value in DOCUMENT_CONTENT_TYPES;
}

export function isResumeContentType(value: string): value is ResumeContentType {
  return value in RESUME_CONTENT_TYPES;
}
