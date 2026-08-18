import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const indexHtml = readFileSync(resolve(process.cwd(), "client/index.html"), "utf8");
const iconUrl = "/manus-storage/mokhtar-portfolio-icon_7e4ac79e.png?v=1";

describe("site icon metadata", () => {
  it("uses the portfolio icon for the browser favicon", () => {
    expect(indexHtml).toContain(`rel="icon" type="image/png" href="${iconUrl}"`);
    expect(indexHtml).toContain(`rel="shortcut icon" type="image/png" href="${iconUrl}"`);
  });

  it("uses the portfolio icon for Apple touch shortcuts", () => {
    expect(indexHtml).toContain(`rel="apple-touch-icon" href="${iconUrl}"`);
  });
});
