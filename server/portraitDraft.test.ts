import { describe, expect, it } from "vitest";
import { defaultPortfolioContent } from "../shared/portfolioContent";
import { withPortraitUrl } from "../shared/portraitDraft";

describe("portrait draft", () => {
  it("can stage a new portrait and restore the original before saving", () => {
    const original = defaultPortfolioContent.profile.portraitUrl;
    const staged = withPortraitUrl(defaultPortfolioContent, "/manus-storage/portfolio-portraits/new.webp");
    const cancelled = withPortraitUrl(staged, original);

    expect(staged.profile.portraitUrl).toBe("/manus-storage/portfolio-portraits/new.webp");
    expect(cancelled.profile.portraitUrl).toBe(original);
  });
});
