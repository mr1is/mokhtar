import { createContext, useContext, useEffect, useState } from "react";
import {
  nextPortfolioTheme,
  THEME_STORAGE_KEY,
  THEME_TRANSITION_CLASS,
  THEME_TRANSITION_DURATION_MS,
  type PortfolioTheme,
} from "../lib/theme";

type Theme = PortfolioTheme;

let themeTransitionTimer: number | undefined;

interface ThemeContextType {
  theme: Theme;
  toggleTheme?: () => void;
  switchable: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  switchable?: boolean;
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
  switchable = false,
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(() => {
    if (!switchable) return defaultTheme;

    const themeFromUrl = new URLSearchParams(window.location.search).get("theme");
    if (themeFromUrl === "dark" || themeFromUrl === "light") return themeFromUrl;

    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;

    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : defaultTheme;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;

    if (switchable) localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme, switchable]);

  const toggleTheme = switchable ? () => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion) {
      root.classList.add(THEME_TRANSITION_CLASS);
      if (themeTransitionTimer) window.clearTimeout(themeTransitionTimer);
      themeTransitionTimer = window.setTimeout(
        () => root.classList.remove(THEME_TRANSITION_CLASS),
        THEME_TRANSITION_DURATION_MS,
      );
    }

    setTheme(previous => nextPortfolioTheme(previous));
  } : undefined;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, switchable }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
