import { describe, expect, it } from "vitest";
import { portfolioVisuals } from "@shared/portfolioVisuals";

describe("portfolio visual assets", () => {
  it("uses the uploaded EMC logo from managed storage", () => {
    expect(portfolioVisuals.emcLogo).toBe("/manus-storage/emc-logo_8386d5e3.jpg");
  });

  it("keeps every portfolio visual asset on managed storage", () => {
    expect(Object.values(portfolioVisuals).every((asset) => asset.startsWith("/manus-storage/"))).toBe(true);
  });
});
