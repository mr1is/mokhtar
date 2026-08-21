// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createElement, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { defaultPortfolioContent } from "../shared/portfolioContent";

const mutateAsync = vi.hoisted(() => vi.fn());
const certificateMutateAsync = vi.hoisted(() => vi.fn());
const resumeMutateAsync = vi.hoisted(() => vi.fn());
const attachmentMutateAsync = vi.hoisted(() => vi.fn());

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
      uploadPortrait: { useMutation: () => ({ mutateAsync, isPending: false }) },
      uploadCertificate: { useMutation: () => ({ mutateAsync: certificateMutateAsync, isPending: false }) },
      uploadResume: { useMutation: () => ({ mutateAsync: resumeMutateAsync, isPending: false }) },
      uploadAttachment: { useMutation: () => ({ mutateAsync: attachmentMutateAsync, isPending: false }) },
    },
  },
}));

import PortfolioEditor from "../client/src/pages/PortfolioEditor";

afterEach(() => {
  cleanup();
  mutateAsync.mockReset();
  certificateMutateAsync.mockReset();
  resumeMutateAsync.mockReset();
  attachmentMutateAsync.mockReset();
});

describe("PortfolioEditor portrait draft interaction", () => {
  it("previews an uploaded portrait and restores the prior preview when cancellation is selected", async () => {
    const uploadedUrl = "/manus-storage/portfolio/portraits/replacement.jpg";
    mutateAsync.mockResolvedValue({ url: uploadedUrl });
    render(createElement(PortfolioEditor));

    const preview = screen.getByAltText("معاينة الصورة الشخصية") as HTMLImageElement;
    const originalUrl = defaultPortfolioContent.profile.portraitUrl;
    expect(preview.getAttribute("src")).toBe(originalUrl);

    const input = document.getElementById("portrait-upload") as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["portrait"], "new.jpg", { type: "image/jpeg" })] } });

    await waitFor(() => expect(preview.getAttribute("src")).toBe(uploadedUrl));
    const cancelButton = screen.getByRole("button", { name: "إلغاء تغيير الصورة" }) as HTMLButtonElement;
    expect(cancelButton.hasAttribute("disabled")).toBe(false);

    fireEvent.click(cancelButton);
    await waitFor(() => expect(preview.getAttribute("src")).toBe(originalUrl));
  });

  it("stages an uploaded certificate and a custom text field before the owner saves all changes", async () => {
    certificateMutateAsync.mockResolvedValue({ url: "/manus-storage/portfolio/certificates/cloud.pdf", contentType: "application/pdf" });
    render(createElement(PortfolioEditor));

    fireEvent.change(screen.getByLabelText("عنوان الشهادة"), { target: { value: "AWS Cloud Practitioner" } });
    const certificateInput = document.getElementById("certificate-upload") as HTMLInputElement;
    fireEvent.change(certificateInput, { target: { files: [new File(["certificate"], "cloud.pdf", { type: "application/pdf" })] } });
    await waitFor(() => expect(screen.getByText("AWS Cloud Practitioner")).toBeTruthy());

    fireEvent.change(screen.getByLabelText("تسمية الحقل"), { target: { value: "موقع شخصي" } });
    fireEvent.change(screen.getByLabelText("القيمة النصية"), { target: { value: "مهتم بتطوير حلول رقمية عملية" } });
    fireEvent.click(screen.getByRole("button", { name: "إضافة الحقل" }));

    await waitFor(() => expect(screen.getByText("موقع شخصي")).toBeTruthy());
    expect(certificateMutateAsync).toHaveBeenCalledWith(expect.objectContaining({ contentType: "application/pdf" }));
  });
});
