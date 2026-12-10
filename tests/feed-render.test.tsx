// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { PostCard } from "@/components/PostCard";
import { seedPosts } from "@/lib/seed-data";

afterEach(cleanup);

const byKind = (pred: (p: (typeof seedPosts)[number]) => boolean) => {
  const p = seedPosts.find(pred);
  if (!p) throw new Error("missing seed fixture");
  return p;
};

describe("PostCard with seed fixtures", () => {
  it("renders YouTube embed iframe", () => {
    const { container } = render(<PostCard post={byKind((p) => p.embed_provider === "youtube")} />);
    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\//);
    expect(iframe?.getAttribute("referrerpolicy")).not.toBe("no-referrer");
  });

  it("renders TikTok embed iframe", () => {
    const { container } = render(<PostCard post={byKind((p) => p.embed_provider === "tiktok")} />);
    const iframe = container.querySelector("iframe");
    expect(iframe?.getAttribute("src")).toMatch(/^https:\/\/www\.tiktok\.com\/player\/v1\//);
  });

  it("renders link card with safe anchor", () => {
    const post = byKind((p) => p.type === "link");
    const { container } = render(<PostCard post={post} />);
    const a = container.querySelector(`a[href="${post.url}"]`);
    expect(a).not.toBeNull();
    expect(a?.getAttribute("rel")).toContain("noopener");
    expect(a?.getAttribute("rel")).toContain("noreferrer");
  });

  it("renders write-up markdown as HTML", () => {
    const { container } = render(<PostCard post={byKind((p) => p.type === "writeup")} />);
    const headings = Array.from(container.querySelectorAll("h1,h2,h3")).map((h) => h.textContent);
    expect(headings).toContain("No media hosting");
    expect(container.querySelector("strong")?.textContent).toBe("links out");
    expect(container.querySelectorAll(".md li").length).toBe(3);
  });

  it("does not render raw HTML from markdown", () => {
    const post = {
      ...byKind((p) => p.type === "writeup"),
      body: "hi <script>alert(1)</script><img src=x onerror=alert(1)>",
    };
    const { container } = render(<PostCard post={post} />);
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });
});
