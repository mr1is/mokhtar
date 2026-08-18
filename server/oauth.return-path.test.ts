import { describe, expect, it } from "vitest";
import { getSafeOAuthReturnPath } from "./_core/oauth";

describe("OAuth return path", () => {
  it("keeps an internal management route after login", () => {
    expect(getSafeOAuthReturnPath("/manage?section=profile#editor")).toBe("/manage?section=profile#editor");
  });

  it("falls back to the home page for external or malformed routes", () => {
    expect(getSafeOAuthReturnPath("https://example.com")).toBe("/");
    expect(getSafeOAuthReturnPath("//example.com")).toBe("/");
    expect(getSafeOAuthReturnPath()).toBe("/");
  });
});
