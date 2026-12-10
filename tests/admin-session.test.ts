import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { signSession, verifySession, SESSION_MAX_AGE_S } from "@/lib/admin-session";

describe("admin session", () => {
  beforeEach(() => {
    process.env.ADMIN_SESSION_SECRET = "a-test-secret-with-32-plus-characters!!";
  });
  afterEach(() => {
    delete process.env.ADMIN_SESSION_SECRET;
  });

  it("signs and verifies", () => {
    expect(verifySession(signSession())).toBe(true);
  });

  it("rejects missing/garbage tokens", () => {
    expect(verifySession(undefined)).toBe(false);
    expect(verifySession("")).toBe(false);
    expect(verifySession("a.b.c")).toBe(false);
    expect(verifySession("nodot")).toBe(false);
  });

  it("rejects tampered payload or signature", () => {
    const [payload, sig] = signSession().split(".");
    const forged = Buffer.from(JSON.stringify({ sub: "admin", exp: Date.now() + 1e12 })).toString(
      "base64url",
    );
    expect(verifySession(`${forged}.${sig}`)).toBe(false);
    expect(verifySession(`${payload}.${sig.slice(0, -2)}xx`)).toBe(false);
  });

  it("rejects expired", () => {
    const t = signSession(1_000);
    expect(verifySession(t, 1_000 + SESSION_MAX_AGE_S * 1000 + 1)).toBe(false);
    expect(verifySession(t, 2_000)).toBe(true);
  });

  it("rejects when signed with a different secret or secret unset", () => {
    const t = signSession();
    process.env.ADMIN_SESSION_SECRET = "different-secret-different-secret-xx";
    expect(verifySession(t)).toBe(false);
    delete process.env.ADMIN_SESSION_SECRET;
    expect(verifySession(t)).toBe(false);
  });
});
