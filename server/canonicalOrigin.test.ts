import { describe, expect, it } from "vitest";
import { getCanonicalPortfolioUrl, PRODUCTION_ORIGIN } from "../client/src/lib/canonicalOrigin";

describe("legacy portfolio domain redirect", () => {
  it("moves the obsolete phone shortcut to the official production domain", () => {
    expect(
      getCanonicalPortfolioUrl({
        hostname: "kpzbzpzq.manus.space",
        pathname: "/manage",
        search: "?from=shortcut",
        hash: "#editor",
      }),
    ).toBe(`${PRODUCTION_ORIGIN}/manage?from=shortcut#editor`);
  });

  it("does not redirect the official site or development previews", () => {
    expect(
      getCanonicalPortfolioUrl({ hostname: "mokhtarfolio-kpzbzpzq.manus.space", pathname: "/", search: "", hash: "" }),
    ).toBeNull();
    expect(
      getCanonicalPortfolioUrl({ hostname: "localhost", pathname: "/", search: "", hash: "" }),
    ).toBeNull();
  });
});
