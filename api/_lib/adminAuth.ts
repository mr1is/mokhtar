import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "mokhtar_admin_session";

export function allowedEmail(): string {
  return (process.env.ALLOWED_ADMIN_EMAIL || "").trim().toLowerCase();
}

export function authConfigured(): boolean {
  return Boolean(
    allowedEmail() &&
      process.env.ADMIN_AUTH_SECRET &&
      process.env.RESEND_API_KEY &&
      process.env.ADMIN_EMAIL_FROM &&
      process.env.GITHUB_ADMIN_TOKEN,
  );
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
