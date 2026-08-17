import { describe, expect, it } from "vitest";
import { buildContactMailto } from "../client/src/lib/contactMail";

describe("رابط نموذج التواصل المحلي", () => {
  it("ينشئ رسالة بريد Outlook تحتوي بيانات الزائر", () => {
    const url = buildContactMailto({
      name: "سارة أحمد",
      email: "sara@example.com",
      message: "أرغب في مناقشة مشروع جديد.",
    });

    expect(url).toContain("mailto:mikhw@outlook.sa?");
    expect(decodeURIComponent(url)).toContain("الاسم: سارة أحمد");
    expect(decodeURIComponent(url)).toContain("sara@example.com");
    expect(decodeURIComponent(url)).toContain("أرغب في مناقشة مشروع جديد.");
  });
});
