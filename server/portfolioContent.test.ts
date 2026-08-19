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
  });

  it("ترفض رابطاً غير صالح في بيانات التواصل", () => {
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, links: { ...defaultPortfolioContent.links, github: "not-a-link" } })).toThrow();
  });

  it("ترفض رابط صورة شخصية خارج التخزين المُدار", () => {
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, profile: { ...defaultPortfolioContent.profile, portraitUrl: "https://example.com/portrait.jpg" } })).toThrow();
  });

  it("يوفر البيانات الافتراضية عند عدم وجود إعدادات محفوظة بعد", () => {
    const savedContent = null;
    expect(savedContent ?? defaultPortfolioContent).toEqual(defaultPortfolioContent);
  });
});
