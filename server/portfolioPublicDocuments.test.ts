// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { defaultPortfolioContent } from "../shared/portfolioContent";

let activeLanguage: "ar" | "en" = "en";

const savedContent = {
  ...defaultPortfolioContent,
  resume: {
    fileUrl: "/manus-storage/portfolio/resume/mokhtar-cv.pdf",
    fileName: "mokhtar-cv.pdf",
    updatedAt: "2026-08-22T00:00:00.000Z",
  },
  certificates: [{
    id: "cloud-certificate",
    title: "شهادة أساسيات السحابة",
    titleTranslations: { ar: "شهادة أساسيات السحابة", en: "Cloud Foundations Certificate" },
    issuedBy: "أكاديمية AWS",
    issuedByTranslations: { ar: "أكاديمية AWS", en: "AWS Academy" },
    year: "2026",
    fileUrl: "/manus-storage/portfolio/certificates/cloud-foundations.pdf",
  }],
  customFields: [{
    id: "hero-link",
    label: "ملخص المشروع",
    labelTranslations: { ar: "ملخص المشروع", en: "Project brief" },
    type: "link" as const,
    value: "https://example.com/brief",
    section: "hero" as const,
    position: 0,
  }, {
    id: "contact-note",
    label: "التوفر",
    labelTranslations: { ar: "التوفر", en: "Availability" },
    type: "text" as const,
    value: "متاح للاستشارات التقنية.",
    valueTranslations: { ar: "متاح للاستشارات التقنية.", en: "Available for technical consulting." },
    section: "contact" as const,
    position: 0,
  }],
};

vi.mock("@/lib/trpc", () => ({
  trpc: { portfolio: { get: { useQuery: () => ({ data: savedContent }) } } },
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: activeLanguage, toggleLanguage: vi.fn() }),
}));

vi.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: vi.fn() }),
}));

import Home from "../client/src/pages/Home";

afterEach(() => {
  activeLanguage = "en";
  cleanup();
});

describe("public portfolio documents", () => {
  it("shows the owner-managed résumé, certificates, and custom fields to visitors", () => {
    render(createElement(Home));

    const resume = screen.getByRole("link", { name: /download résumé/i });
    expect(resume.getAttribute("href")).toBe(savedContent.resume!.fileUrl);
    expect(screen.getByText("Cloud Foundations Certificate")).toBeTruthy();
    expect(screen.getByText("AWS Academy · 2026")).toBeTruthy();
    expect(screen.getByText("Project brief")).toBeTruthy();
    expect(screen.getByText("Availability")).toBeTruthy();
    expect(screen.getByText("Available for technical consulting.")).toBeTruthy();
  });

  it("uses the Arabic document and custom-field text when Arabic is selected", () => {
    activeLanguage = "ar";
    render(createElement(Home));

    expect(screen.getByText("شهادة أساسيات السحابة")).toBeTruthy();
    expect(screen.getByText("أكاديمية AWS · 2026")).toBeTruthy();
    expect(screen.getByText("ملخص المشروع")).toBeTruthy();
    expect(screen.getByText("التوفر")).toBeTruthy();
    expect(screen.getByText("متاح للاستشارات التقنية.")).toBeTruthy();
  });
});
