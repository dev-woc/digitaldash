// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";

import {
  emptyStateCopy,
  feedTitle,
  filterLabel,
  parseFeedFilter,
  TYPE_PLURAL,
} from "@/lib/feed-filter";

vi.mock("@/lib/posts-repo", () => ({ listPosts: vi.fn(async () => []) }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import Home, { generateMetadata } from "@/app/page";

afterEach(cleanup);

describe("parseFeedFilter", () => {
  it("returns an empty filter for no params", () => {
    expect(parseFeedFilter({})).toEqual({ type: undefined, tag: undefined });
  });

  it("accepts known types and rejects unknown ones", () => {
    expect(parseFeedFilter({ type: "embed" }).type).toBe("embed");
    expect(parseFeedFilter({ type: "link" }).type).toBe("link");
    expect(parseFeedFilter({ type: "writeup" }).type).toBe("writeup");
    expect(parseFeedFilter({ type: "video" }).type).toBeUndefined();
    expect(parseFeedFilter({ type: "EMBED" }).type).toBeUndefined();
  });

  it("takes the first value of array params", () => {
    expect(parseFeedFilter({ type: ["link", "embed"], tag: ["Meta", "x"] })).toEqual({
      type: "link",
      tag: "meta",
    });
  });

  it("trims and lowercases the tag, dropping empty or >32 char tags", () => {
    expect(parseFeedFilter({ tag: "  MeTa  " }).tag).toBe("meta");
    expect(parseFeedFilter({ tag: "   " }).tag).toBeUndefined();
    expect(parseFeedFilter({ tag: "" }).tag).toBeUndefined();
    expect(parseFeedFilter({ tag: "a".repeat(32) }).tag).toBe("a".repeat(32));
    expect(parseFeedFilter({ tag: "a".repeat(33) }).tag).toBeUndefined();
  });
});

describe("TYPE_PLURAL", () => {
  it("matches the filter chip labels", () => {
    expect(TYPE_PLURAL).toEqual({ embed: "Videos", link: "Links", writeup: "Write-ups" });
  });
});

describe("filterLabel", () => {
  it("is undefined with no filter", () => {
    expect(filterLabel({})).toBeUndefined();
  });
  it("labels type, tag, and both", () => {
    expect(filterLabel({ type: "embed" })).toBe("Videos");
    expect(filterLabel({ tag: "meta" })).toBe("#meta");
    expect(filterLabel({ type: "embed", tag: "meta" })).toBe("Videos · #meta");
  });
});

describe("emptyStateCopy", () => {
  it("keeps the unfiltered copy", () => {
    expect(emptyStateCopy({})).toBe("Nothing here yet.");
  });
  it("names the type", () => {
    expect(emptyStateCopy({ type: "embed" })).toBe("No videos yet.");
    expect(emptyStateCopy({ type: "link" })).toBe("No links yet.");
    expect(emptyStateCopy({ type: "writeup" })).toBe("No write-ups yet.");
  });
  it("names the tag", () => {
    expect(emptyStateCopy({ tag: "meta" })).toBe("No posts tagged #meta yet.");
  });
  it("names both", () => {
    expect(emptyStateCopy({ type: "link", tag: "meta" })).toBe("No links tagged #meta yet.");
  });
});

describe("feedTitle", () => {
  it("builds the document title", () => {
    expect(feedTitle({})).toBe("DigitalDash");
    expect(feedTitle({ type: "embed" })).toBe("Videos · DigitalDash");
    expect(feedTitle({ tag: "meta" })).toBe("#meta · DigitalDash");
    expect(feedTitle({ type: "embed", tag: "meta" })).toBe("Videos · #meta · DigitalDash");
  });
});

describe("Home page", () => {
  it("renders the heading and a filter-aware empty state", async () => {
    const el = await Home({ searchParams: Promise.resolve({ type: "embed" }) });
    render(el);

    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s).toHaveLength(1);
    expect(h1s[0].textContent).toBe("Feed");

    expect(screen.getByText("Showing: Videos")).toBeTruthy();
    expect(screen.getByText("No videos yet.")).toBeTruthy();

    const showAll = screen.getByRole("link", { name: "Show all posts" });
    expect(showAll.getAttribute("href")).toBe("/");
    expect(screen.queryByText("Clear filters")).toBeNull();
  });

  it("shows the combined label for type + tag", async () => {
    render(await Home({ searchParams: Promise.resolve({ type: "link", tag: "Meta" }) }));
    expect(screen.getByText("Showing: Links · #meta")).toBeTruthy();
    expect(screen.getByText("No links tagged #meta yet.")).toBeTruthy();
  });

  it("unfiltered: keeps the original copy and no reset link", async () => {
    render(await Home({ searchParams: Promise.resolve({}) }));
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("Nothing here yet.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Show all posts" })).toBeNull();
    expect(screen.queryByText(/^Showing:/)).toBeNull();
  });
});

describe("generateMetadata", () => {
  it("returns a filter-aware title", async () => {
    expect(await generateMetadata({ searchParams: Promise.resolve({ tag: "meta" }) })).toEqual({
      title: "#meta · DigitalDash",
    });
    expect(await generateMetadata({ searchParams: Promise.resolve({}) })).toEqual({
      title: "DigitalDash",
    });
  });
});
