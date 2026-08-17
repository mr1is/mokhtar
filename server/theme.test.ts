import { describe, expect, it } from "vitest";
import {
  nextPortfolioTheme,
  THEME_TRANSITION_CLASS,
  THEME_TRANSITION_DURATION_MS,
} from "../client/src/lib/theme";

describe("مبدل وضع العرض", () => {
  it("ينتقل بين الوضعين الفاتح والليلي", () => {
    expect(nextPortfolioTheme("light")).toBe("dark");
    expect(nextPortfolioTheme("dark")).toBe("light");
  });

  it("يستخدم انتقالاً قصيراً ومحدداً للسمة", () => {
    expect(THEME_TRANSITION_CLASS).toBe("theme-transitioning");
    expect(THEME_TRANSITION_DURATION_MS).toBe(420);
  });
});
