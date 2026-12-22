import { createHmac, createPublicKey, timingSafeEqual, verify as cryptoVerify } from "node:crypto";

export const ADMIN_COOKIE = "mokhtar_admin_session";

export function allowedEmail(): string {
  return (process.env.ALLOWED_ADMIN_EMAIL || "").trim().toLowerCase();
}

export function googleClientId(): string {
  return (process.env.GOOGLE_CLIENT_ID || "").trim();
}

export function authConfigured(): boolean {
  return Boolean(
    allowedEmail() &&
      process.env.ADMIN_AUTH_SECRET &&
      googleClientId() &&
      process.env.GITHUB_ADMIN_TOKEN,
  );
}

type GoogleJwk = { kid?: string; kty?: string; alg?: string; n?: string; e?: string };
let googleJwksCache: { expiresAt: number; keys: GoogleJwk[] } | null = null;

async function googleJwks(): Promise<GoogleJwk[]> {
  if (googleJwksCache && googleJwksCache.expiresAt > Date.now()) return googleJwksCache.keys;
  const response = await fetch("https://www.googleapis.com/oauth2/v3/certs", {
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error("تعذّر التحقق من Google الآن. حاول مجدداً.");
  const data: any = await response.json().catch(() => null);
  const keys = Array.isArray(data?.keys) ? data.keys : [];
  if (!keys.length) throw new Error("تعذّر التحقق من Google الآن. حاول مجدداً.");
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("cache-control") || "")?.[1] || 3600);
  googleJwksCache = { keys, expiresAt: Date.now() + Math.min(Math.max(maxAge, 60), 86400) * 1000 };
  return keys;
}

function decodeJwtPart(part: string): any {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

/**
 * يتحقق خادمياً من Google ID token: التوقيع عبر JWKS الرسمي،
 * والمُصدِر والجمهور والانتهاء والبريد الموثّق، ثم قائمة بريد واحد فقط.
 */
export async function verifyGoogleIdToken(credential: unknown): Promise<string | null> {
  if (typeof credential !== "string" || !credential || credential.length > 8192 || !authConfigured()) return null;
  const parts = credential.split(".");
  if (parts.length !== 3) return null;
  let header: any;
  let payload: any;
  try {
    header = decodeJwtPart(parts[0]);
    payload = decodeJwtPart(parts[1]);
  } catch {
    return null;
  }
  if (header?.alg !== "RS256" || typeof header?.kid !== "string") return null;

  const keys = await googleJwks();
  const jwk = keys.find(key => key.kid === header.kid && key.kty === "RSA" && key.n && key.e);
  if (!jwk) return null;
  let signatureValid = false;
  try {
    const publicKey = createPublicKey({ key: jwk as any, format: "jwk" });
    signatureValid = cryptoVerify(
      "RSA-SHA256",
      Buffer.from(`${parts[0]}.${parts[1]}`, "utf8"),
      publicKey,
      Buffer.from(parts[2], "base64url"),
    );
  } catch {
    return null;
  }
  if (!signatureValid) return null;

  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(payload?.aud) ? payload.aud : [payload?.aud];
  const email = typeof payload?.email === "string" ? payload.email.trim().toLowerCase() : "";
  const emailVerified = payload?.email_verified === true || payload?.email_verified === "true";
  if (
    !["accounts.google.com", "https://accounts.google.com"].includes(payload?.iss) ||
    !audiences.includes(googleClientId()) ||
    typeof payload?.exp !== "number" ||
    payload.exp <= now ||
    (typeof payload?.iat === "number" && payload.iat > now + 300) ||
    !emailVerified ||
    !email ||
    email !== allowedEmail()
  ) {
    return null;
  }
  return email;
}

function base64url(value: string): string {
  return Buffer.from(value, "utf8").toString("base64url");
}

function sign(payload: string): string {
  const secret = process.env.ADMIN_AUTH_SECRET || "";
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

export function createSignedToken(data: Record<string, unknown>, ttlSeconds: number): string {
  const payload = base64url(
    JSON.stringify({ ...data, exp: Math.floor(Date.now() / 1000) + ttlSeconds }),
  );
  return `${payload}.${sign(payload)}`;
}

export function verifySignedToken(token: string | undefined | null): Record<string, any> | null {
  if (!token || !process.env.ADMIN_AUTH_SECRET) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.exp || data.exp < Math.floor(Date.now() / 1000)) return null;
    return data;
  } catch {
    return null;
  }
}

export function parseCookies(req: any): Record<string, string> {
  const header = req.headers?.cookie || "";
  const cookies: Record<string, string> = {};
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index > 0) cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
  }
  return cookies;
}

export function sessionEmail(req: any): string | null {
  const data = verifySignedToken(parseCookies(req)[ADMIN_COOKIE]);
  const email = typeof data?.email === "string" ? data.email.toLowerCase() : null;
  if (!email || data?.purpose !== "session") return null;
  // القائمة البيضاء تُفحص في كل طلب، لا عند تسجيل الدخول فقط.
  if (!allowedEmail() || email !== allowedEmail()) return null;
  return email;
}

export function sessionCookie(email: string): string {
  const token = createSignedToken({ email, purpose: "session" }, 60 * 60 * 8);
  return `${ADMIN_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 60 * 8}`;
}

export function clearSessionCookie(): string {
  return `${ADMIN_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

export function sameOrigin(req: any): boolean {
  const origin = req.headers?.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers?.host;
  } catch {
    return false;
  }
}
