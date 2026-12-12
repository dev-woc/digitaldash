import type { ProjectInputParsed } from "@/lib/projects";

/**
 * Valid `PUT /api/projects` inputs, shaped exactly like parsed request bodies.
 * Tests only -- these are never seeded into the database.
 *
 * The sort_orders and names are picked so ordering is meaningful: `building` sorts
 * before `live` alphabetically, and `paused` before `live`, so a status-blind sort
 * would produce a different order than the expected one.
 */
export const fixtureProjects: ProjectInputParsed[] = [
  {
    slug: "zebra-live",
    name: "Zebra Live",
    tagline: "Live and shipping",
    status: "live",
    repo_url: "https://github.com/example/zebra-live",
    live_url: "https://zebra.example.com",
    sort_order: 20,
  },
  {
    slug: "alpha-building",
    name: "Alpha Building",
    tagline: "Still under construction",
    status: "building",
    repo_url: "https://github.com/example/alpha-building",
    live_url: null,
    sort_order: 10,
  },
  {
    slug: "beta-paused",
    name: "Beta Paused",
    tagline: "",
    status: "paused",
    repo_url: null,
    live_url: null,
    sort_order: 5,
  },
];
