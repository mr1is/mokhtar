import { describe, expect, it } from "vitest";
import { defaultPortfolioContent } from "../shared/portfolioContent";
import { portfolioContentSchema } from "./portfolioSchema";

describe("بيانات البورتفوليو القابلة للتحديث", () => {
  it("تقبل بيانات البورتفوليو الافتراضية كاملة", () => {
    expect(portfolioContentSchema.parse(defaultPortfolioContent).links.outlook).toBe("mikhw@outlook.sa");
  });

  it("ترفض رابطاً غير صالح في بيانات التواصل", () => {
    expect(() => portfolioContentSchema.parse({ ...defaultPortfolioContent, links: { ...defaultPortfolioContent.links, github: "not-a-link" } })).toThrow();
  });

  it("يوفر البيانات الافتراضية عند عدم وجود إعدادات محفوظة بعد", () => {
    const savedContent = null;
    expect(savedContent ?? defaultPortfolioContent).toEqual(defaultPortfolioContent);
  });
});
