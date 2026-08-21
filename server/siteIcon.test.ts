import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const indexHtml = readFileSync(resolve(process.cwd(), "client/index.html"), "utf8");
const manifest = JSON.parse(
  readFileSync(resolve(process.cwd(), "client/public/site.webmanifest"), "utf8"),
) as { id: string; background_color: string; theme_color: string; icons: Array<{ src: string; purpose?: string }> };

describe("site icon metadata", () => {
  it("uses the M monogram icon for browser and Apple shortcuts", () => {
    expect(indexHtml).toContain('rel="icon" type="image/png" sizes="192x192" href="/manus-storage/mokhtar-m-pwa-192_77fa2378.png"');
    expect(indexHtml).toContain('rel="apple-touch-icon" sizes="180x180" href="/manus-storage/mokhtar-m-pwa-192_77fa2378.png"');
  });

  it("links a fresh M-brand manifest with an ivory launch background", () => {
    expect(indexHtml).toContain('rel="manifest" href="/site.webmanifest?v=5"');
    expect(manifest.id).toBe("/mokhtar-m-app-v5");
    expect(manifest.background_color).toBe("#f7f2e9");
    expect(manifest.theme_color).toBe("#17324A");
    expect(manifest.icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/manus-storage/mokhtar-m-pwa-maskable-512_2899e527.png", purpose: "maskable" }),
      ]),
    );
  });
});
