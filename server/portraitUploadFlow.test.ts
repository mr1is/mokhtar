import { describe, expect, it, vi } from "vitest";

const storagePut = vi.hoisted(() => vi.fn());

vi.mock("./storage", () => ({ storagePut }));
vi.mock("./_core/env", () => ({ ENV: { ownerOpenId: "portrait-owner" } }));

import { appRouter } from "./routers";

describe("authenticated portrait upload flow", () => {
  it("stores a valid portrait through the owner-only procedure and returns its managed URL", async () => {
    storagePut.mockResolvedValue({
      key: "portfolio/portraits/portrait-owner-test.jpg",
      url: "/manus-storage/portfolio/portraits/portrait-owner-test.jpg",
    });

    const caller = appRouter.createCaller({
      user: {
        id: 1,
        openId: "portrait-owner",
        name: "مختار",
        email: "mekhoo73@gmail.com",
        loginMethod: "manus",
        role: "user",
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      },
      req: {} as never,
      res: {} as never,
    });

    const result = await caller.portfolio.uploadPortrait({
      data: Buffer.from("portrait-image-bytes").toString("base64"),
      contentType: "image/jpeg",
    });

    expect(storagePut).toHaveBeenCalledWith(
      expect.stringMatching(/^portfolio\/portraits\/portrait-owner-\d+\.jpg$/),
      expect.any(Buffer),
      "image/jpeg",
    );
    expect(result.url).toBe("/manus-storage/portfolio/portraits/portrait-owner-test.jpg");
  });
});
