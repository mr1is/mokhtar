import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type PortfolioLanguage = "ar" | "en";

// Bump the key once so visitors who used the earlier Arabic-first release
// receive the new English default; every later manual selection is preserved.
const LANGUAGE_STORAGE_KEY = "mokhtar-portfolio-language-v2";

export function getInitialPortfolioLanguage(storedLanguage: string | null): PortfolioLanguage {
  return storedLanguage === "ar" || storedLanguage === "en" ? storedLanguage : "en";
}

export function nextPortfolioLanguage(currentLanguage: PortfolioLanguage): PortfolioLanguage {
  return currentLanguage === "ar" ? "en" : "ar";
}

type LanguageContextValue = {
  language: PortfolioLanguage;
  toggleLanguage: () => void;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<PortfolioLanguage>(() =>
    getInitialPortfolioLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY)),
  );

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === "ar" ? "rtl" : "ltr";
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage: () => setLanguage(nextPortfolioLanguage) }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
