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

describe("PostCard tag pill sizing", () => {
  it("gives each tag link min-h-8 and inline-flex", () => {
    const post = seedPosts.find((p) => p.tags.length > 0);
    if (!post) throw new Error("missing tagged seed fixture");
    render(<PostCard post={post} />);
    const tags = screen.getByRole("list", { name: "Tags" });
    for (const tag of post.tags) {
      const a = within(tags).getByRole("link", { name: `#${tag}` });
      expect(a.className).toContain("min-h-8");
      expect(a.className).toContain("inline-flex");
    }
  });
});

describe("FilterChips sizing", () => {
  it("gives chips min-h-11", () => {
    render(<FilterChips type="embed" tag="meta" />);
    const nav = screen.getByRole("navigation", { name: "Filter posts" });
    const links = within(nav).getAllByRole("link");
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      expect(link.className).toContain("min-h-11");
    }
  });
});
