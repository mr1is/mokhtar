import { describe, expect, it } from "vitest";
import { decodeDocumentUpload, isDocumentContentType, isResumeContentType, MAX_DOCUMENT_BYTES } from "./portfolioUpload";

describe("document upload validation", () => {
  it("accepts a PDF certificate and resolves the managed extension", () => {
    const result = decodeDocumentUpload(Buffer.from("certificate-pdf-bytes").toString("base64"), "application/pdf");
    expect(result.extension).toBe("pdf");
    expect(result.bytes.toString()).toBe("certificate-pdf-bytes");
  });

  it("accepts certificate images but limits resumes to PDF", () => {
    expect(isDocumentContentType("image/webp")).toBe(true);
    expect(isDocumentContentType("image/gif")).toBe(false);
    expect(isResumeContentType("application/pdf")).toBe(true);
    expect(isResumeContentType("image/png")).toBe(false);
  });

  it("rejects malformed data and documents that exceed the size limit", () => {
    expect(() => decodeDocumentUpload("not a base64 payload!", "application/pdf")).toThrow("غير صالح");
    expect(() => decodeDocumentUpload(Buffer.alloc(MAX_DOCUMENT_BYTES + 1).toString("base64"), "application/pdf")).toThrow("8 ميغابايت");
  });
});
