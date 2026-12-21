// @vitest-environment jsdom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup, screen } from "@testing-library/react";

import { ProjectCard } from "@/components/ProjectCard";
import type { Project } from "@/lib/projects";

afterEach(cleanup);

const project: Project = {
  slug: "mystery",
  name: "Mystery Project",
  tagline: "Unknown status fallback",
  status: "archived" as never,
  repo_url: null,
  live_url: null,
  sort_order: 0,
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("ProjectCard with an unknown status", () => {
  it("falls back to an 'Unknown' label and a safe badge class", () => {
    render(<ProjectCard project={project} />);

    const badge = screen.getByTestId("status-badge");
    expect(badge.textContent).toBe("Unknown");
    expect(badge.getAttribute("aria-label")).toBe("Status: Unknown");
    expect(badge.className).not.toContain("undefined");
  });
});
