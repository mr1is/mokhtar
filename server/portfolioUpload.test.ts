import { describe, expect, it } from "vitest";
import { decodePortraitUpload, isPortraitContentType, MAX_PORTRAIT_BYTES } from "./portfolioUpload";

describe("portrait upload validation", () => {
  it("accepts a valid JPEG payload and resolves its storage extension", () => {
    const result = decodePortraitUpload(Buffer.from("portrait-bytes").toString("base64"), "image/jpeg");
    expect(result.extension).toBe("jpg");
    expect(result.bytes.toString()).toBe("portrait-bytes");
  });

  it("rejects malformed base64 and files beyond the permitted size", () => {
    expect(() => decodePortraitUpload("not a base64 payload!", "image/png")).toThrow("غير صالح");
    expect(() => decodePortraitUpload(Buffer.alloc(MAX_PORTRAIT_BYTES + 1).toString("base64"), "image/png")).toThrow("3 ميغابايت");
  });

  it("allows only supported image media types", () => {
    expect(isPortraitContentType("image/webp")).toBe(true);
    expect(isPortraitContentType("image/gif")).toBe(false);
  });
});
