export const THEME_STORAGE_KEY = "mr1is-theme";

export type PortfolioTheme = "light" | "dark";

export function nextPortfolioTheme(currentTheme: PortfolioTheme): PortfolioTheme {
  return currentTheme === "dark" ? "light" : "dark";
}
