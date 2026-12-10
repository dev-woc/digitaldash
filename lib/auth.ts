import { timingSafeEqual } from "node:crypto";

/** Constant-time string compare; length mismatch returns false. */
export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

export function isAgentAuthorized(req: Request): boolean {
  const expected = process.env.AGENT_API_TOKEN;
  if (!expected) return false;
  const header = req.headers.get("authorization");
  if (!header) return false;
  const m = /^Bearer (.+)$/.exec(header);
  if (!m) return false;
  return safeEqual(m[1], expected);
}
