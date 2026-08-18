import { describe, expect, it } from "vitest";
import { defaultPortfolioContent } from "@shared/portfolioContent";
import { englishPortfolioContent, getSkillCategories, portfolioUiCopy } from "@shared/portfolioTranslations";

describe("portfolio translations and skill categories", () => {
  it("organises the selected skills into readable technical categories", () => {
    const categories = getSkillCategories(defaultPortfolioContent.skills);

    expect(categories).toEqual([
      { key: "frontend", items: ["HTML", "CSS", "JavaScript", "TypeScript"] },
      { key: "backend", items: ["PHP", "Python", "Java", "C#", "C++"] },
      { key: "database", items: ["SQL"] },
      { key: "frameworks", items: ["Laravel", "Bootstrap"] },
    ]);
  });

  it("provides a complete English skill view and language-switch label", () => {
    expect(englishPortfolioContent.skills.programming).toContain("TypeScript");
    expect(englishPortfolioContent.skills.frameworks).toEqual(["Laravel", "Bootstrap"]);
    expect(portfolioUiCopy.en.languageButton).toBe("ع");
    expect(portfolioUiCopy.en.skills.frontend).toBe("Front-end");
  });
});
