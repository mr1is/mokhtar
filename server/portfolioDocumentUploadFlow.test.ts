import { describe, expect, it, vi } from "vitest";

const storagePut = vi.hoisted(() => vi.fn());

vi.mock("./storage", () => ({ storagePut }));
vi.mock("./_core/env", () => ({ ENV: { ownerOpenId: "documents-owner" } }));

import { appRouter } from "./routers";

const caller = () => appRouter.createCaller({
  user: { id: 1, openId: "documents-owner", name: "مختار", email: "mekhoo73@gmail.com", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
  req: {} as never,
  res: {} as never,
});

describe("authenticated portfolio document upload flow", () => {
  it("stores a certificate in the owner-scoped managed storage path", async () => {
    storagePut.mockResolvedValue({ key: "portfolio/certificates/documents-owner-test.pdf", url: "/manus-storage/portfolio/certificates/documents-owner-test.pdf" });

    const result = await caller().portfolio.uploadCertificate({ data: Buffer.from("certificate-bytes").toString("base64"), contentType: "application/pdf" });

    expect(storagePut).toHaveBeenCalledWith(expect.stringMatching(/^portfolio\/certificates\/documents-owner-\d+\.pdf$/), expect.any(Buffer), "application/pdf");
    expect(result.url).toMatch(/^\/manus-storage\/portfolio\/certificates\//);
  });

  it("stores the resume in a separate owner-scoped PDF path", async () => {
    storagePut.mockResolvedValue({ key: "portfolio/resumes/documents-owner-test.pdf", url: "/manus-storage/portfolio/resumes/documents-owner-test.pdf" });

    const result = await caller().portfolio.uploadResume({ data: Buffer.from("resume-bytes").toString("base64"), contentType: "application/pdf" });

    expect(storagePut).toHaveBeenCalledWith(expect.stringMatching(/^portfolio\/resumes\/documents-owner-\d+\.pdf$/), expect.any(Buffer), "application/pdf");
    expect(result.url).toMatch(/^\/manus-storage\/portfolio\/resumes\//);
  });
});
