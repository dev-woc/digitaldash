import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/lib/posts-repo", () => ({
  createPost: vi.fn(async (input: Record<string, unknown>, source?: string) => ({
    id: "11111111-1111-1111-1111-111111111111",
    ...input,
    source,
  })),
  listPosts: vi.fn(async () => []),
}));

import { POST } from "@/app/api/posts/route";
import { createPost } from "@/lib/posts-repo";

const TOKEN = "test-token-123";
const valid = { type: "link", title: "Hello", url: "https://example.com" };

function req(body: unknown, headers: Record<string, string> = {}) {
  return new Request("http://localhost/api/posts", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/posts", () => {
  beforeEach(() => {
    process.env.AGENT_API_TOKEN = TOKEN;
    vi.mocked(createPost).mockClear();
  });
  afterEach(() => {
    delete process.env.AGENT_API_TOKEN;
  });

  it("401 without Authorization header", async () => {
    const res = await POST(req(valid));
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: "unauthorized" });
    expect(createPost).not.toHaveBeenCalled();
  });

  it("401 with wrong token", async () => {
    const res = await POST(req(valid, { authorization: "Bearer wrong" }));
    expect(res.status).toBe(401);
  });

  it("401 with non-Bearer scheme", async () => {
    const res = await POST(req(valid, { authorization: `Basic ${TOKEN}` }));
    expect(res.status).toBe(401);
  });

  it("401 when env token is empty, even with an empty bearer", async () => {
    process.env.AGENT_API_TOKEN = "";
    expect((await POST(req(valid, { authorization: "Bearer " }))).status).toBe(401);
    expect((await POST(req(valid, { authorization: "Bearer x" }))).status).toBe(401);
  });

  it("401 when env token is unset", async () => {
    delete process.env.AGENT_API_TOKEN;
    const res = await POST(req(valid, { authorization: `Bearer ${TOKEN}` }));
    expect(res.status).toBe(401);
  });

  it("201 with correct token and valid payload", async () => {
    const res = await POST(req(valid, { authorization: `Bearer ${TOKEN}` }));
    expect(res.status).toBe(201);
    expect(createPost).toHaveBeenCalledTimes(1);
    expect(vi.mocked(createPost).mock.calls[0][1]).toBe("agent");
  });

  it("forces non-jordan source", async () => {
    await POST(req({ ...valid, source: "Jordan" }, { authorization: `Bearer ${TOKEN}` }));
    expect(vi.mocked(createPost).mock.calls[0][1]).toBe("agent");
    await POST(req({ ...valid, source: "bot-1" }, { authorization: `Bearer ${TOKEN}` }));
    expect(vi.mocked(createPost).mock.calls[1][1]).toBe("bot-1");
  });

  it("400 with invalid payload", async () => {
    const res = await POST(req({ type: "nope" }, { authorization: `Bearer ${TOKEN}` }));
    expect(res.status).toBe(400);
    const j = await res.json();
    expect(j.error).toBeTruthy();
    expect(Array.isArray(j.issues)).toBe(true);
    expect(createPost).not.toHaveBeenCalled();
  });

  it("400 with invalid JSON", async () => {
    const res = await POST(req("{not json", { authorization: `Bearer ${TOKEN}` }));
    expect(res.status).toBe(400);
  });
});
