import { z } from "zod";

export const PROJECT_STATUSES = ["building", "live", "paused"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  status: ProjectStatus;
  repo_url: string | null;
  live_url: string | null;
  sort_order: number;
  updated_at: string;
}

/** Display order: live first, then building, then paused. */
const STATUS_RANK: Record<ProjectStatus, number> = { live: 0, building: 1, paused: 2 };

/** Code-unit compare, so the result never depends on the runtime's collation. */
function cmp(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

/**
 * Deterministic project ordering: status rank, then sort_order, then name, then slug.
 * Applied after the DB query so the order holds regardless of DB collation.
 */
export function sortProjects(projects: readonly Project[]): Project[] {
  return [...projects].sort((a, b) => {
    const byStatus = STATUS_RANK[a.status] - STATUS_RANK[b.status];
    if (byStatus !== 0) return byStatus;
    if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
    const byName = cmp(a.name, b.name);
    if (byName !== 0) return byName;
    return cmp(a.slug, b.slug);
  });
}

/** `""`, `null` and `undefined` all mean "no URL". */
const emptyToNull = (v: unknown) => (v === "" || v === null || v === undefined ? null : v);

export const slugSchema = z
  .string()
  .trim()
  .min(1, "slug is required")
  .max(64, "slug must be at most 64 characters")
  .regex(/^[a-z0-9-]+$/, "slug may only contain lowercase letters, digits and hyphens");

const nameSchema = z
  .string()
  .trim()
  .min(1, "name is required")
  .max(100, "name must be at most 100 characters");

const taglineSchema = z.string().trim().max(160, "tagline must be at most 160 characters").default("");

const httpsOnly = (u: URL) =>
  u.protocol === "https:" && u.hostname.length > 0 && u.username === "" && u.password === "";

/**
 * Canonical serialization of a URL that has already been validated.
 *
 * `URL` lowercases the scheme and host and drops the default `:443` port, which is
 * exactly what the DB's case-sensitive `like 'https://github.com/%'` / `like 'https://%'`
 * checks need -- a raw `HTTPS://GitHub.com/x` would otherwise pass validation here and
 * then violate the check constraint at insert time (a 500).
 *
 * The one thing `URL` does that we must undo: it always serializes a bare origin as
 * `https://host/`, so `"https://example.com"` would come back with a trailing slash it
 * never had. Strip that final `/` only when the input did not ask for one -- i.e. the
 * path is exactly `/` with no query or hash. Everything else keeps `URL`'s serialization.
 */
function canonicalUrl(raw: string): string {
  const input = raw.trim();
  const u = new URL(input);
  const href = u.href;
  if (u.pathname === "/" && u.search === "" && u.hash === "" && !input.endsWith("/")) {
    return href.slice(0, -1);
  }
  return href;
}

const repoUrlSchema = z
  .string()
  .trim()
  .max(2048, "repo_url must be an https://github.com/... URL")
  .refine((v) => {
    try {
      const u = new URL(v);
      return httpsOnly(u) && u.hostname === "github.com" && u.pathname.length > 1;
    } catch {
      return false;
    }
  }, "repo_url must be an https://github.com/... URL")
  // Runs only after the refine passed, so the URL parses and the canonical form is
  // guaranteed to start with "https://github.com/".
  .transform(canonicalUrl);

const liveUrlSchema = z
  .string()
  .trim()
  .max(2048, "live_url must be an https:// URL")
  .refine((v) => {
    try {
      return httpsOnly(new URL(v));
    } catch {
      return false;
    }
  }, "live_url must be an https:// URL")
  // Likewise guaranteed to start with "https://".
  .transform(canonicalUrl);

export const ProjectInput = z.strictObject({
  slug: slugSchema,
  name: nameSchema,
  tagline: taglineSchema,
  status: z.enum(PROJECT_STATUSES),
  repo_url: z.preprocess(emptyToNull, repoUrlSchema.nullable()),
  live_url: z.preprocess(emptyToNull, liveUrlSchema.nullable()),
  sort_order: z.number().int("sort_order must be an integer").min(-100000).max(100000).default(0),
});

export type ProjectInputParsed = z.output<typeof ProjectInput>;

/** The body of `PUT /api/projects`: a whole-directory upsert. */
export const ProjectsPutBody = z
  .strictObject({ projects: z.array(ProjectInput).max(200) })
  .superRefine((v, ctx) => {
    const firstSeen = new Map<string, number>();
    v.projects.forEach((p, i) => {
      const prev = firstSeen.get(p.slug);
      if (prev === undefined) {
        firstSeen.set(p.slug, i);
        return;
      }
      ctx.addIssue({
        code: "custom",
        path: ["projects", i, "slug"],
        message: `duplicate slug "${p.slug}" (also at index ${prev})`,
      });
    });
  });
