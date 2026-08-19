import { describe, expect, it } from "vitest";
import { portfolioVisuals } from "@shared/portfolioVisuals";

describe("portfolio branding", () => {
  it("uses the recolored M monogram for the first visible site mark", () => {
    expect(portfolioVisuals.logo).toBe("/manus-storage/mokhtar-m-logo-stone-copper_b8b0f92a.png");
  });
});
