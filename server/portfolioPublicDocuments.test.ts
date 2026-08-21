// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { defaultPortfolioContent } from "../shared/portfolioContent";

const savedContent = {
  ...defaultPortfolioContent,
  resume: {
    fileUrl: "/manus-storage/portfolio/resume/mokhtar-cv.pdf",
    fileName: "mokhtar-cv.pdf",
    updatedAt: "2026-08-22T00:00:00.000Z",
  },
  certificates: [{
    id: "cloud-certificate",
    title: "Cloud Foundations Certificate",
    issuedBy: "AWS Academy",
    year: "2026",
    fileUrl: "/manus-storage/portfolio/certificates/cloud-foundations.pdf",
  }],
  customFields: [{
    id: "hero-link",
    label: "Project brief",
    type: "link" as const,
    value: "https://example.com/brief",
    section: "hero" as const,
    position: 0,
  }, {
    id: "contact-note",
    label: "Availability",
    type: "text" as const,
    value: "Available for technical consulting.",
    section: "contact" as const,
    position: 0,
  }],
};

vi.mock("@/lib/trpc", () => ({
  trpc: { portfolio: { get: { useQuery: () => ({ data: savedContent }) } } },
}));

vi.mock("@/contexts/LanguageContext", () => ({
  useLanguage: () => ({ language: "en", toggleLanguage: vi.fn() }),
}));

vi.mock("@/contexts/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: vi.fn() }),
}));

import Home from "../client/src/pages/Home";

afterEach(cleanup);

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
});
