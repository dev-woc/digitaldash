import { createHmac } from "node:crypto";
import { safeEqual } from "./auth";

export const SESSION_COOKIE = "dd_admin";
export const SESSION_MAX_AGE_S = 7 * 24 * 60 * 60;

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  return s && s.length > 0 ? s : null;
}

function mac(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function signSession(now: number = Date.now()): string {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set");
  const payload = Buffer.from(
    JSON.stringify({ sub: "admin", exp: now + SESSION_MAX_AGE_S * 1000 }),
  ).toString("base64url");
  return `${payload}.${mac(payload, key)}`;
}

export function verifySession(token: string | undefined | null, now: number = Date.now()): boolean {
  const key = secret();
  if (!key || !token) return false;
  const [payload, sig, extra] = token.split(".");
  if (!payload || !sig || extra !== undefined) return false;
  if (!safeEqual(sig, mac(payload, key))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return data.sub === "admin" && typeof data.exp === "number" && data.exp > now;
  } catch {
    return false;
  }
}
