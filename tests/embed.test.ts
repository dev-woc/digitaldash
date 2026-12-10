import { describe, it, expect } from "vitest";
import { parseEmbedUrl } from "@/lib/embed";

const yt = (id: string) => `https://www.youtube-nocookie.com/embed/${id}`;

describe("parseEmbedUrl", () => {
  it("youtube watch", () => {
    expect(parseEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=5")).toEqual({
      provider: "youtube",
      id: "dQw4w9WgXcQ",
      embedSrc: yt("dQw4w9WgXcQ"),
    });
  });
  it("youtu.be", () => {
    expect(parseEmbedUrl("https://youtu.be/dQw4w9WgXcQ?si=x")?.embedSrc).toBe(yt("dQw4w9WgXcQ"));
  });
  it("youtube shorts", () => {
    expect(parseEmbedUrl("https://www.youtube.com/shorts/abcDEF12345")?.embedSrc).toBe(
      yt("abcDEF12345"),
    );
  });
  it("tiktok video", () => {
    expect(parseEmbedUrl("https://www.tiktok.com/@scout2015/video/6718335390845095173")).toEqual({
      provider: "tiktok",
      id: "6718335390845095173",
      embedSrc: "https://www.tiktok.com/player/v1/6718335390845095173",
    });
  });
  it("rejects others", () => {
    expect(parseEmbedUrl("https://vimeo.com/1")).toBeNull();
    expect(parseEmbedUrl("https://www.youtube.com/watch")).toBeNull();
    expect(parseEmbedUrl("https://evil.com/?u=youtube.com/watch?v=dQw4w9WgXcQ")).toBeNull();
    expect(parseEmbedUrl("https://www.tiktok.com/@a/video/abc")).toBeNull();
    expect(parseEmbedUrl("nope")).toBeNull();
  });
});
