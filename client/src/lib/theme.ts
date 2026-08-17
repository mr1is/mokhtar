export const THEME_STORAGE_KEY = "mr1is-theme";

export type PortfolioTheme = "light" | "dark";

export const THEME_TRANSITION_CLASS = "theme-transitioning";
export const THEME_TRANSITION_DURATION_MS = 420;

export function nextPortfolioTheme(currentTheme: PortfolioTheme): PortfolioTheme {
  return currentTheme === "dark" ? "light" : "dark";
}
