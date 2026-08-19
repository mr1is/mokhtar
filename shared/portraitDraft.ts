import type { PortfolioContent } from "./portfolioContent";

export function withPortraitUrl(content: PortfolioContent, portraitUrl: string): PortfolioContent {
  return {
    ...content,
    profile: {
      ...content.profile,
      portraitUrl,
    },
  };
}
