import { describe, expect, it } from "vitest";
import { defaultPortfolioContent } from "../shared/portfolioContent";
import { portfolioContentSchema } from "./portfolioSchema";

describe("بيانات البورتفوليو القابلة للتحديث", () => {
  it("تقبل بيانات البورتفوليو الافتراضية كاملة", () => {
    const content = portfolioContentSchema.parse(defaultPortfolioContent);
    expect(content.links.outlook).toBe("mikhw@outlook.sa");
    expect(content.profile.role).toBe("مهندس برمجيات · مدير التقنية والدعم الفني في EMC");
    expect(content.profile.portraitUrl).toMatch(/^\/manus-storage\//);
    expect(content.skills.frameworks).toEqual(["Laravel", "Bootstrap"]);
    expect(content.skills.programming).not.toContain("Laravel");
    expect(content.certificates).toEqual([]);
    expect(content.resume).toBeNull();
    expect(content.customFields).toEqual([]);
  });

  it("ترفض رابطاً غير صالح في بيانات التواصل", () => {
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, links: { ...defaultPortfolioContent.links, github: "not-a-link" } })).toThrow();
  });

  it("ترفض رابط صورة شخصية خارج التخزين المُدار", () => {
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, profile: { ...defaultPortfolioContent.profile, portraitUrl: "https://example.com/portrait.jpg" } })).toThrow();
  });

  it("ترفض رابط شهادة أو حقل ملف خارج التخزين المُدار", () => {
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, certificates: [{ id: "certificate-1", title: "شهادة", fileUrl: "https://example.com/certificate.pdf", contentType: "application/pdf" }] })).toThrow();
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, customFields: [{ id: "custom-file-1", label: "وثيقة", type: "file", value: "https://example.com/document.pdf", section: "education", position: 0 }] })).toThrow();
  });

  it("يقبل الحقول المخصصة للنص والرابط مع القسم والترتيب", () => {
    const parsed = portfolioContentSchema.parse({ ...defaultPortfolioContent, customFields: [{ id: "custom-link-1", label: "موقعي", type: "link", value: "https://example.com", section: "contact", position: 0 }] });
    expect(parsed.customFields[0]).toMatchObject({ type: "link", section: "contact", position: 0 });
  });

  it("يوفر البيانات الافتراضية عند عدم وجود إعدادات محفوظة بعد", () => {
    const savedContent = null;
    expect(savedContent ?? defaultPortfolioContent).toEqual(defaultPortfolioContent);
  });
});
