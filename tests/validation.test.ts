import { describe, it, expect } from "vitest";
import { PostInput } from "@/lib/validation";

describe("PostInput", () => {
  it("accepts a youtube embed and derives provider", () => {
    const r = PostInput.parse({ type: "embed", title: "t", url: "https://youtu.be/dQw4w9WgXcQ" });
    expect(r.embed_provider).toBe("youtube");
  });

  it("accepts a tiktok embed", () => {
    const r = PostInput.parse({
      type: "embed",
      title: "t",
      url: "https://www.tiktok.com/@a/video/123",
    });
    expect(r.embed_provider).toBe("tiktok");
  });

  it("embed requires url", () => {
    expect(PostInput.safeParse({ type: "embed", title: "t" }).success).toBe(false);
  });

  it("embed rejects non-YouTube/TikTok URL", () => {
    expect(
      PostInput.safeParse({ type: "embed", title: "t", url: "https://vimeo.com/123" }).success,
    ).toBe(false);
  });

  it("link requires url, accepts valid", () => {
    expect(PostInput.safeParse({ type: "link", title: "t" }).success).toBe(false);
    const r = PostInput.parse({ type: "link", title: "t", url: "https://example.com" });
    expect(r.embed_provider).toBeNull();
  });

  it("writeup requires body", () => {
    expect(PostInput.safeParse({ type: "writeup", title: "t" }).success).toBe(false);
    expect(PostInput.safeParse({ type: "writeup", title: "t", body: "# hi" }).success).toBe(true);
  });

  it("rejects bad URL and non-http schemes", () => {
    expect(PostInput.safeParse({ type: "link", title: "t", url: "not a url" }).success).toBe(false);
    expect(
      PostInput.safeParse({ type: "link", title: "t", url: "javascript:alert(1)" }).success,
    ).toBe(false);
  });

  it("rejects unknown type", () => {
    expect(PostInput.safeParse({ type: "video", title: "t" }).success).toBe(false);
  });

  it("rejects too many tags, normalizes tags", () => {
    const base = { type: "writeup", title: "t", body: "b" };
    const many = Array.from({ length: 11 }, (_, i) => `t${i}`);
    expect(PostInput.safeParse({ ...base, tags: many }).success).toBe(false);
    const r = PostInput.parse({ ...base, tags: ["  Foo "] });
    expect(r.tags).toEqual(["foo"]);
    expect(PostInput.safeParse({ ...base, tags: ["x".repeat(33)] }).success).toBe(false);
  });

  it("enforces title and body limits", () => {
    expect(PostInput.safeParse({ type: "writeup", title: "", body: "b" }).success).toBe(false);
    expect(
      PostInput.safeParse({ type: "writeup", title: "x".repeat(201), body: "b" }).success,
    ).toBe(false);
    expect(
      PostInput.safeParse({ type: "writeup", title: "t", body: "x".repeat(5001) }).success,
    ).toBe(false);
  });
});
