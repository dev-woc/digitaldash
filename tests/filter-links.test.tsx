// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, screen, within } from "@testing-library/react";
import { FilterChips } from "@/components/FilterChips";
import { PostCard } from "@/components/PostCard";
import { seedPosts } from "@/lib/seed-data";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/"),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() })),
}));

afterEach(cleanup);

describe("FilterChips links", () => {
  it("builds hrefs and marks only the active type", () => {
    render(<FilterChips type="embed" tag="meta" />);
    const nav = screen.getByRole("navigation", { name: "Filter posts" });
    const link = (name: string | RegExp) => within(nav).getByRole("link", { name });

    expect(link("All").getAttribute("href")).toBe("/?tag=meta");
    expect(link("Videos").getAttribute("href")).toBe("/?type=embed&tag=meta");
    expect(link("Links").getAttribute("href")).toBe("/?type=link&tag=meta");
    expect(link("Write-ups").getAttribute("href")).toBe("/?type=writeup&tag=meta");
    expect(link("Remove tag filter meta").getAttribute("href")).toBe("/?type=embed");

    const current = within(nav)
      .getAllByRole("link")
      .filter((a) => a.getAttribute("aria-current") === "page");
    expect(current.map((a) => a.textContent)).toEqual(["Videos"]);
  });
});

describe("PostCard tag links", () => {
  it("links each tag to /?tag=<tag>", () => {
    const post = seedPosts.find((p) => p.tags.length > 0);
    if (!post) throw new Error("missing tagged seed fixture");
    render(<PostCard post={post} />);
    const tags = screen.getByRole("list", { name: "Tags" });
    for (const tag of post.tags) {
      const a = within(tags).getByRole("link", { name: `#${tag}` });
      expect(a.getAttribute("href")).toBe(`/?tag=${encodeURIComponent(tag)}`);
    }
  });

  it("keeps the external LinkCard anchor safe", () => {
    const post = seedPosts.find((p) => p.type === "link");
    if (!post) throw new Error("missing link seed fixture");
    const { container } = render(<PostCard post={post} />);
    const a = container.querySelector(`a[href="${post.url}"]`);
    expect(a?.getAttribute("rel")).toContain("noopener");
    expect(a?.getAttribute("rel")).toContain("noreferrer");
  });
});
