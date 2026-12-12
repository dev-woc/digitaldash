// @vitest-environment jsdom
import { describe, it, expect, afterEach, beforeEach, vi } from "vitest";
import { render, cleanup, screen, within } from "@testing-library/react";
import type { Mock } from "vitest";

import { ProjectGrid } from "@/components/ProjectGrid";
import { SiteNav } from "@/components/SiteNav";
import type { Project } from "@/lib/projects";

vi.mock("@/lib/projects-repo", () => ({ listProjects: vi.fn() }));

import ProjectsPage from "@/app/projects/page";
import { listProjects } from "@/lib/projects-repo";

const listProjectsMock = listProjects as unknown as Mock;

afterEach(cleanup);

const live: Project = {
  slug: "digitaldash",
  name: "DigitalDash",
  tagline: "A dashboard for everything we ship.",
  status: "live",
  repo_url: "https://github.com/dev-woc/digitaldash",
  live_url: "https://dash.example.com",
  sort_order: 1,
  updated_at: "2026-01-05T00:00:00.000Z",
};

const building: Project = {
  slug: "waypoint",
  name: "Waypoint",
  tagline: "Trip planning that stays out of the way.",
  status: "building",
  repo_url: "https://github.com/dev-woc/waypoint",
  live_url: null,
  sort_order: 2,
  updated_at: "2026-02-11T00:00:00.000Z",
};

const paused: Project = {
  slug: "quietlog",
  name: "QuietLog",
  tagline: "",
  status: "paused",
  repo_url: null,
  live_url: null,
  sort_order: 3,
  updated_at: "2025-11-20T00:00:00.000Z",
};

const fixtures: Project[] = [live, building, paused];

const linkFor = (container: HTMLElement, href: string) =>
  container.querySelector<HTMLAnchorElement>(`a[href="${href}"]`);

const hasHashHref = (root: HTMLElement) =>
  Array.from(root.querySelectorAll("a")).some((a) => a.getAttribute("href") === "#");

beforeEach(() => {
  listProjectsMock.mockReset();
});

describe("ProjectGrid", () => {
  it("renders one card per project with name, tagline and badge", () => {
    const { container } = render(<ProjectGrid projects={fixtures} />);

    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(fixtures.length);

    for (const project of fixtures) {
      expect(screen.getByRole("heading", { level: 2, name: project.name })).toBeTruthy();
    }

    expect(screen.getByText(live.tagline)).toBeTruthy();
    expect(screen.getByText(building.tagline)).toBeTruthy();
    // paused has an empty tagline -> its <p> is omitted entirely
    const pausedCard = screen
      .getByRole("heading", { level: 2, name: paused.name })
      .closest("article") as HTMLElement;
    expect(pausedCard.querySelectorAll("p")).toHaveLength(0);

    const badges = screen.getAllByTestId("status-badge");
    expect(badges.map((b) => b.textContent)).toEqual(["Live", "Building", "Paused"]);
  });

  it("gives each status a distinct badge color", () => {
    render(<ProjectGrid projects={fixtures} />);
    const classes = screen.getAllByTestId("status-badge").map((b) => b.className);
    expect(new Set(classes).size).toBe(classes.length);
  });

  it("renders external links with the right href, target and rel", () => {
    const { container } = render(<ProjectGrid projects={fixtures} />);

    const liveSite = linkFor(container, live.live_url!);
    expect(liveSite).not.toBeNull();
    expect(liveSite?.getAttribute("target")).toBe("_blank");
    expect(liveSite?.getAttribute("rel")).toContain("noopener");
    expect(liveSite?.getAttribute("rel")).toContain("noreferrer");
    expect(liveSite?.textContent).toBe("Live site");

    const code = linkFor(container, live.repo_url!);
    expect(code).not.toBeNull();
    expect(code?.getAttribute("target")).toBe("_blank");
    expect(code?.getAttribute("rel")).toContain("noopener");
    expect(code?.getAttribute("rel")).toContain("noreferrer");
    expect(code?.textContent).toBe("Code");
  });

  it("gives every link an accessible name containing the project name", () => {
    const { container } = render(<ProjectGrid projects={fixtures} />);
    const liveSite = linkFor(container, live.live_url!);
    const code = linkFor(container, live.repo_url!);
    expect(liveSite?.getAttribute("aria-label")).toContain(live.name);
    expect(code?.getAttribute("aria-label")).toContain(live.name);
  });

  it("omits a link whose url is missing and never emits href='#'", () => {
    const { container } = render(<ProjectGrid projects={fixtures} />);

    // building: repo only, no live site
    const buildingCard = screen.getByRole("heading", { level: 2, name: building.name })
      .closest("article") as HTMLElement;
    expect(buildingCard).not.toBeNull();
    expect(within(buildingCard).queryByText("Live site")).toBeNull();
    expect(within(buildingCard).getByText("Code")).toBeTruthy();

    // paused: neither
    const pausedCard = screen.getByRole("heading", { level: 2, name: paused.name })
      .closest("article") as HTMLElement;
    expect(pausedCard).not.toBeNull();
    expect(within(pausedCard).queryByText("Live site")).toBeNull();
    expect(within(pausedCard).queryByText("Code")).toBeNull();
    expect(pausedCard.querySelectorAll("a")).toHaveLength(0);

    expect(hasHashHref(container)).toBe(false);
  });

  it("shows the empty state for an empty list", () => {
    const { container } = render(<ProjectGrid projects={[]} />);
    expect(screen.getByTestId("projects-empty")).toBeTruthy();
    expect(screen.getByTestId("projects-empty").textContent).toContain("No projects yet.");
    expect(container.querySelectorAll("article")).toHaveLength(0);
  });
});

describe("ProjectCard layout & a11y (WAY-173)", () => {
  it("stretches cards to the row height and pins the link row to the bottom", () => {
    const { container } = render(<ProjectGrid projects={fixtures} />);

    const items = Array.from(container.querySelectorAll("li"));
    expect(items).toHaveLength(fixtures.length);
    for (const li of items) {
      expect(li.classList.contains("h-full")).toBe(true);
    }

    const articles = Array.from(container.querySelectorAll("article"));
    expect(articles).toHaveLength(fixtures.length);
    for (const article of articles) {
      expect(article.classList.contains("flex")).toBe(true);
      expect(article.classList.contains("flex-col")).toBe(true);
      expect(article.classList.contains("h-full")).toBe(true);

      const linkRow = article.lastElementChild as HTMLElement;
      expect(linkRow.tagName).toBe("DIV");
      expect(linkRow.classList.contains("mt-auto")).toBe(true);
      expect(linkRow.classList.contains("mt-3")).toBe(false);
    }
  });

  it("exposes the status badge as 'Status: <label>' while keeping visible text", () => {
    render(<ProjectGrid projects={fixtures} />);

    const badges = screen.getAllByTestId("status-badge");
    expect(badges.map((b) => b.textContent)).toEqual(["Live", "Building", "Paused"]);
    for (const badge of badges) {
      const label = badge.getAttribute("aria-label");
      expect(label).toMatch(/^Status: (Live|Building|Paused)$/);
      expect(label).toBe(`Status: ${badge.textContent}`);
      expect(badge.getAttribute("aria-hidden")).toBe("true");
    }

    const srOnly = screen.getByText("Status: Live");
    expect(srOnly).toBeTruthy();
    expect(srOnly.classList.contains("sr-only")).toBe(true);
    expect(screen.getByText("Status: Building")).toBeTruthy();
    expect(screen.getByText("Status: Paused")).toBeTruthy();
  });

  it("still renders the link row for a card with no links", () => {
    render(<ProjectGrid projects={[paused]} />);

    const card = screen.getByRole("heading", { level: 2, name: paused.name })
      .closest("article") as HTMLElement;
    const linkRow = card.lastElementChild as HTMLElement;
    expect(linkRow.tagName).toBe("DIV");
    expect(linkRow.classList.contains("mt-auto")).toBe(true);
    expect(linkRow.querySelectorAll("a")).toHaveLength(0);
  });
});

describe("ProjectsPage", () => {
  it("renders cards in the order returned", async () => {
    listProjectsMock.mockResolvedValue(fixtures);
    const { container } = render(await ProjectsPage());

    expect(screen.getByRole("heading", { level: 1, name: "Projects" })).toBeTruthy();

    const names = Array.from(container.querySelectorAll("article h2")).map((h) => h.textContent);
    expect(names).toEqual(fixtures.map((p) => p.name));
  });

  it("renders the empty state when the repo returns []", async () => {
    listProjectsMock.mockResolvedValue([]);
    render(await ProjectsPage());

    expect(screen.getByTestId("projects-empty")).toBeTruthy();
    expect(screen.queryAllByRole("alert")).toHaveLength(0);
  });

  it("renders an alert when the repo rejects", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    listProjectsMock.mockRejectedValue(new Error("db down"));

    render(await ProjectsPage());

    expect(screen.getByRole("alert").textContent).toContain("Couldn't load projects right now");
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("SiteNav", () => {
  it("links to the feed and the projects page", () => {
    const { container } = render(<SiteNav />);

    expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();

    const feed = container.querySelector<HTMLAnchorElement>('a[href="/"]');
    const projects = container.querySelector<HTMLAnchorElement>('a[href="/projects"]');
    expect(feed?.textContent).toBe("Feed");
    expect(projects?.textContent).toBe("Projects");
  });
});
