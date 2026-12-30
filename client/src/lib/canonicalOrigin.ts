export const PRODUCTION_ORIGIN = "https://mokhtar-albartani.vercel.app";

const LEGACY_PORTFOLIO_HOSTS = new Set([
  "kpzbzpzq.manus.space",
  "mokhtarfolio-kpzbzpzq.manus.space",
]);

type BrowserLocation = Pick<Location, "hostname" | "pathname" | "search" | "hash">;

/**
 * Redirect only the obsolete Manus install domains seen in older phone
 * shortcuts. Development previews and the official production domain
 * are intentionally untouched.
 */
export function getCanonicalPortfolioUrl(location: BrowserLocation): string | null {
  if (!LEGACY_PORTFOLIO_HOSTS.has(location.hostname)) return null;

  return `${PRODUCTION_ORIGIN}${location.pathname}${location.search}${location.hash}`;
}
