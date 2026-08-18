import { describe, expect, it } from "vitest";
import { getInitialPortfolioLanguage, nextPortfolioLanguage } from "../client/src/contexts/LanguageContext";

describe("لغة البورتفوليو الافتراضية", () => {
  it("تبدأ بالإنجليزية عند عدم وجود تفضيل محفوظ", () => {
    expect(getInitialPortfolioLanguage(null)).toBe("en");
  });

  it("تحترم اللغة التي يختارها الزائر لاحقاً", () => {
    expect(getInitialPortfolioLanguage("ar")).toBe("ar");
    expect(getInitialPortfolioLanguage("en")).toBe("en");
  });

  it("يبقى زر اللغة قادراً على التبديل في الاتجاهين", () => {
    expect(nextPortfolioLanguage("en")).toBe("ar");
    expect(nextPortfolioLanguage("ar")).toBe("en");
  });
});
