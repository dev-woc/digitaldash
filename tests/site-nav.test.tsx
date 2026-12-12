// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { SiteNav } from "@/components/SiteNav";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() })),
}));

const mockPath = (p: string | null) => vi.mocked(usePathname).mockReturnValue(p as string);

afterEach(cleanup);

const links = () => ({
  feed: screen.getByRole("link", { name: "Feed" }),
  projects: screen.getByRole("link", { name: "Projects" }),
});

describe("SiteNav active state", () => {
  it("marks Feed active on /", () => {
    mockPath("/");
    render(<SiteNav />);
    const { feed, projects } = links();
    expect(feed.getAttribute("href")).toBe("/");
    expect(feed.getAttribute("aria-current")).toBe("page");
    expect(feed.className).toContain("text-white");
    expect(feed.className).toContain("decoration-sky-400");
    expect(projects.hasAttribute("aria-current")).toBe(false);
    expect(projects.className).toContain("text-gray-300");
  });

  it("marks Projects active on /projects", () => {
    mockPath("/projects");
    render(<SiteNav />);
    const { feed, projects } = links();
    expect(projects.getAttribute("href")).toBe("/projects");
    expect(projects.getAttribute("aria-current")).toBe("page");
    expect(projects.className).toContain("text-white");
    expect(feed.hasAttribute("aria-current")).toBe(false);
    expect(feed.className).toContain("text-gray-300");
  });

  it("marks Projects active on nested /projects/foo", () => {
    mockPath("/projects/foo");
    render(<SiteNav />);
    const { feed, projects } = links();
    expect(projects.getAttribute("aria-current")).toBe("page");
    expect(feed.hasAttribute("aria-current")).toBe(false);
  });

  it("does not treat /projectsfoo as Projects", () => {
    mockPath("/projectsfoo");
    render(<SiteNav />);
    expect(links().projects.hasAttribute("aria-current")).toBe(false);
  });

  it("marks nothing active on /admin", () => {
    mockPath("/admin");
    render(<SiteNav />);
    const { feed, projects } = links();
    expect(feed.hasAttribute("aria-current")).toBe(false);
    expect(projects.hasAttribute("aria-current")).toBe(false);
  });

  it("marks nothing active on null pathname", () => {
    mockPath(null);
    render(<SiteNav />);
    const { feed, projects } = links();
    expect(feed.hasAttribute("aria-current")).toBe(false);
    expect(projects.hasAttribute("aria-current")).toBe(false);
  });

  it("keeps the nav wrapper", () => {
    mockPath("/");
    render(<SiteNav />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav.className).toBe("flex items-center gap-4 text-sm whitespace-nowrap");
  });
});
