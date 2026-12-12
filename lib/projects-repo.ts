import { getSql } from "./db";
import { sortProjects, type Project, type ProjectInputParsed, type ProjectStatus } from "./projects";

type Row = Record<string, unknown>;

function toProject(r: Row): Project {
  const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
  return {
    slug: String(r.slug),
    name: String(r.name),
    tagline: String(r.tagline ?? ""),
    status: r.status as ProjectStatus,
    repo_url: (r.repo_url as string | null) ?? null,
    live_url: (r.live_url as string | null) ?? null,
    sort_order: Number(r.sort_order ?? 0),
    updated_at: iso(r.updated_at),
  };
}

// All queries use $n placeholders with a params array; no user input is concatenated into SQL.

const ORDER_BY = `case status when 'live' then 0 when 'building' then 1 else 2 end, sort_order, name, slug`;

export async function listProjects(): Promise<Project[]> {
  const rows = (await getSql().query(`select * from projects order by ${ORDER_BY}`)) as Row[];
  // Re-sort in JS so the order is deterministic regardless of DB collation.
  return sortProjects(rows.map(toProject));
}

/**
 * Upsert every project in one statement. The Neon HTTP driver runs one statement per
 * call, so there is no multi-statement transaction available here: the whole batch goes
 * through `unnest` in a single insert.
 *
 * `where ... is distinct from ...` means unchanged rows are not written at all, so their
 * `updated_at` stays put and repeated PUTs of the same body are truly idempotent.
 *
 * Rows absent from `input` are never touched -- this is an upsert, not a replace.
 * Returns the number of rows actually inserted or changed.
 */
export async function upsertProjects(input: readonly ProjectInputParsed[]): Promise<number> {
  if (input.length === 0) return 0;
  const rows = (await getSql().query(
    `insert into projects (slug, name, tagline, status, repo_url, live_url, sort_order)
     select * from unnest($1::text[], $2::text[], $3::text[], $4::text[], $5::text[], $6::text[], $7::int[])
     on conflict (slug) do update set
       name = excluded.name,
       tagline = excluded.tagline,
       status = excluded.status,
       repo_url = excluded.repo_url,
       live_url = excluded.live_url,
       sort_order = excluded.sort_order,
       updated_at = now()
     where (projects.name, projects.tagline, projects.status, projects.repo_url, projects.live_url, projects.sort_order)
       is distinct from
       (excluded.name, excluded.tagline, excluded.status, excluded.repo_url, excluded.live_url, excluded.sort_order)
     returning slug`,
    [
      input.map((p) => p.slug),
      input.map((p) => p.name),
      input.map((p) => p.tagline),
      input.map((p) => p.status),
      input.map((p) => p.repo_url),
      input.map((p) => p.live_url),
      input.map((p) => p.sort_order),
    ],
  )) as Row[];
  return rows.length;
}

export async function deleteProject(slug: string): Promise<boolean> {
  const rows = (await getSql().query("delete from projects where slug = $1 returning slug", [
    slug,
  ])) as Row[];
  return rows.length > 0;
}
