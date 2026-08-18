import { describe, expect, it } from "vitest";
import { nextPortfolioTheme } from "../client/src/lib/theme";

describe("مبدل وضع العرض", () => {
  it("ينتقل بين الوضعين الفاتح والليلي", () => {
    expect(nextPortfolioTheme("light")).toBe("dark");
    expect(nextPortfolioTheme("dark")).toBe("light");
  });
});
