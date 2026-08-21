import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: 1, name: "مختار" }, loading: false }),
}));

vi.mock("@/components/DashboardLayout", () => ({
  default: ({ children }: { children: ReactNode }) => createElement("div", { "data-editor-layout": "authenticated" }, children),
}));

vi.mock("@/components/ui/button", () => ({
  Button: ({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => createElement("button", props, children),
}));

vi.mock("@/components/ui/input", () => ({
  Input: (props: InputHTMLAttributes<HTMLInputElement>) => createElement("input", props),
}));

vi.mock("@/components/ui/label", () => ({
  Label: ({ children }: { children: ReactNode }) => createElement("span", undefined, children),
}));

vi.mock("@/components/ui/textarea", () => ({
  Textarea: (props: TextareaHTMLAttributes<HTMLTextAreaElement>) => createElement("textarea", props),
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ portfolio: { get: { invalidate: vi.fn() } } }),
    portfolio: {
      get: { useQuery: () => ({ data: undefined, isLoading: false }) },
      canEdit: { useQuery: () => ({ data: { canEdit: true }, isLoading: false }) },
      update: { useMutation: () => ({ mutate: vi.fn(), isPending: false }) },
      uploadPortrait: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      uploadCertificate: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      uploadResume: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
      uploadAttachment: { useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }) },
    },
  },
}));

import PortfolioEditor from "../client/src/pages/PortfolioEditor";

const css = readFileSync(resolve(process.cwd(), "client/src/index.css"), "utf8");
const editor = readFileSync(resolve(process.cwd(), "client/src/pages/PortfolioEditor.tsx"), "utf8");

describe("portfolio editor dark theme", () => {
  it("uses dedicated dark surfaces for the authenticated editor panels, fields, and save bar", () => {
    expect(editor).toContain("access.data?.canEdit");
    expect(editor).toContain("editor-panel");
    expect(editor).toContain("editor-field");
    expect(editor).toContain("editor-savebar");
    expect(editor).toContain("editor-portrait-panel");
    expect(editor).toContain("portrait-upload");
    expect(css).toContain(".dark .editor-panel");
    expect(css).toContain(".dark .editor-field");
    expect(css).toContain(".dark .editor-savebar");
    expect(css).toContain(".dark .editor-save-button");
    expect(css).toContain(".dark .editor-portrait-panel");
    expect(css).toContain(".dark .editor-document-panel");
  });

  it("renders authenticated editing fields and a save bar carrying the dark-theme hook classes", () => {
    const markup = renderToStaticMarkup(createElement(PortfolioEditor));

    expect(markup).toContain('data-editor-layout="authenticated"');
    expect(markup).toContain("editor-panel");
    expect(markup).toContain("editor-field");
    expect(markup).toContain("editor-savebar");
    expect(markup).toContain("editor-save-button");
    expect(markup).toContain("editor-portrait-panel");
    expect(markup).toContain("اختيار صورة جديدة");
    expect(markup).toContain("إلغاء تغيير الصورة");
    expect(markup).toContain("الشهادات والسيرة الذاتية");
    expect(markup).toContain("الحقول المخصصة");
    expect(markup).toContain("حفظ التعديلات");
  });
});
