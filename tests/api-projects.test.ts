import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

type Row = Record<string, unknown> & { slug: string };

// Monotonic clock so "changed" rows always get a visibly newer updated_at, and
// unchanged rows provably keep the old one.
const state = vi.hoisted(() => {
  let clock = 0;
  return {
    rows: new Map<string, Row>(),
    now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, clock++)).toISOString(),
  };
});

const FIELDS = ["name", "tagline", "status", "repo_url", "live_url", "sort_order"] as const;

vi.mock("@/lib/projects-repo", async () => {
  const { sortProjects } = await import("@/lib/projects");
  return {
    listProjects: vi.fn(async () => sortProjects([...state.rows.values()] as never)),
    upsertProjects: vi.fn(async (input: Row[]) => {
      let changed = 0;
      for (const p of input) {
        const prev = state.rows.get(p.slug);
        // Never delete rows that are missing from the body -- only touch what was sent.
        if (prev && FIELDS.every((f) => prev[f] === p[f])) continue;
        state.rows.set(p.slug, { ...p, updated_at: state.now() });
        changed++;
      }
      return changed;
    }),
    deleteProject: vi.fn(async (slug: string) => state.rows.delete(slug)),
  };
});

import { GET, PUT, DELETE } from "@/app/api/projects/route";
import { listProjects, upsertProjects, deleteProject } from "@/lib/projects-repo";
import { fixtureProjects } from "./fixtures/projects";

const TOKEN = "test-token-123";
const URL_BASE = "http://localhost/api/projects";

function put(body: unknown, headers: Record<string, string> = {}) {
  return new Request(URL_BASE, {
    method: "PUT",
    headers: { "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function del(slug?: string, headers: Record<string, string> = {}) {
  const url = slug === undefined ? URL_BASE : `${URL_BASE}?slug=${encodeURIComponent(slug)}`;
  return new Request(url, { method: "DELETE", headers });
}

const auth = { authorization: `Bearer ${TOKEN}` };
const body = { projects: fixtureProjects };

/** Every rejected write must leave the fake store completely untouched. */
function expectNothingWritten() {
  expect(upsertProjects).not.toHaveBeenCalled();
  expect(deleteProject).not.toHaveBeenCalled();
  expect(state.rows.size).toBe(0);
}

describe("/api/projects", () => {
  beforeEach(() => {
    process.env.AGENT_API_TOKEN = TOKEN;
    state.rows.clear();
    vi.mocked(upsertProjects).mockClear();
    vi.mocked(listProjects).mockClear();
    vi.mocked(deleteProject).mockClear();
  });
  afterEach(() => {
    delete process.env.AGENT_API_TOKEN;
  });

  describe("auth", () => {
    it("PUT 401 without Authorization header", async () => {
      const res = await PUT(put(body));
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "unauthorized" });
      expectNothingWritten();
    });

    it("PUT 401 with wrong token", async () => {
      const res = await PUT(put(body, { authorization: "Bearer wrong" }));
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "unauthorized" });
      expectNothingWritten();
    });

    it("PUT 401 with non-Bearer scheme", async () => {
      const res = await PUT(put(body, { authorization: `Basic ${TOKEN}` }));
      expect(res.status).toBe(401);
      expectNothingWritten();
    });

    it("PUT 401 when the env token is unset", async () => {
      delete process.env.AGENT_API_TOKEN;
      const res = await PUT(put(body, auth));
      expect(res.status).toBe(401);
      expectNothingWritten();
    });

    it("PUT 401 when the env token is empty", async () => {
      process.env.AGENT_API_TOKEN = "";
      expect((await PUT(put(body, { authorization: "Bearer " }))).status).toBe(401);
      expect((await PUT(put(body, { authorization: "Bearer x" }))).status).toBe(401);
      expectNothingWritten();
    });

    it("DELETE 401 without a token", async () => {
      const res = await DELETE(del("zebra-live"));
      expect(res.status).toBe(401);
      expect(await res.json()).toEqual({ error: "unauthorized" });
      expectNothingWritten();
    });

    it("DELETE 401 with a wrong token", async () => {
      expect((await DELETE(del("zebra-live", { authorization: "Bearer nope" }))).status).toBe(401);
      expectNothingWritten();
    });
  });

  describe("PUT validation", () => {
    const bad: Array<[string, unknown]> = [
      ["slug with spaces and caps", { ...fixtureProjects[0], slug: "Bad Slug" }],
      ["slug with an underscore", { ...fixtureProjects[0], slug: "a_b" }],
      ["unknown status", { ...fixtureProjects[0], status: "archived" }],
      ["http:// live_url", { ...fixtureProjects[0], live_url: "http://zebra.example.com" }],
      ["javascript: live_url", { ...fixtureProjects[0], live_url: "javascript:alert(1)" }],
      ["javascript: repo_url", { ...fixtureProjects[0], repo_url: "javascript:alert(1)" }],
      ["repo_url on a non-github host", { ...fixtureProjects[0], repo_url: "https://gitlab.com/a/b" }],
      [
        "repo_url on a github.com subdomain lookalike",
        { ...fixtureProjects[0], repo_url: "https://github.com.evil.com/x" },
      ],
      ["tagline of 161 chars", { ...fixtureProjects[0], tagline: "x".repeat(161) }],
      ["non-integer sort_order", { ...fixtureProjects[0], sort_order: 1.5 }],
    ];

    it.each(bad)("400 on %s", async (_label, project) => {
      const res = await PUT(put({ projects: [project] }, auth));
      expect(res.status).toBe(400);
      const j = await res.json();
      expect(j.error).toBe("invalid payload");
      expect(Array.isArray(j.issues)).toBe(true);
      expect(j.issues.length).toBeGreaterThan(0);
      expectNothingWritten();
    });

    it("400 on duplicate slugs, pointing at the later index", async () => {
      const dup = [
        { ...fixtureProjects[0], slug: "dupe" },
        { ...fixtureProjects[1], slug: "dupe" },
      ];
      const res = await PUT(put({ projects: dup }, auth));
      expect(res.status).toBe(400);
      const j = await res.json();
      expect(j.error).toBe("invalid payload");
      expect(j.issues.some((i: { path: unknown[] }) => i.path.join(".") === "projects.1.slug")).toBe(
        true,
      );
      expectNothingWritten();
    });

    it("400 when the projects key is missing", async () => {
      const res = await PUT(put({}, auth));
      expect(res.status).toBe(400);
      expect((await res.json()).error).toBe("invalid payload");
      expectNothingWritten();
    });

    it("400 when projects is not an array", async () => {
      const res = await PUT(put({ projects: "nope" }, auth));
      expect(res.status).toBe(400);
      expectNothingWritten();
    });

    it("400 on invalid JSON", async () => {
      const res = await PUT(put("{not json", auth));
      expect(res.status).toBe(400);
      expect(await res.json()).toEqual({ error: "invalid JSON", issues: [] });
      expectNothingWritten();
    });

    it("reports every bad field at once", async () => {
      const res = await PUT(
        put(
          {
            projects: [
              { slug: "ok", name: "Ok", tagline: "", status: "live", sort_order: 0 },
              { slug: "Bad Slug", name: "", status: "nope" },
            ],
          },
          auth,
        ),
      );
      expect(res.status).toBe(400);
      const j = await res.json();
      const paths = j.issues.map((i: { path: unknown[] }) => i.path.join("."));
      expect(paths).toContain("projects.1.slug");
      expect(paths).toContain("projects.1.name");
      expect(paths).toContain("projects.1.status");
      expectNothingWritten();
    });
  });

  describe("PUT behaviour", () => {
    it("upserts and returns the fresh list", async () => {
      const res = await PUT(put(body, auth));
      expect(res.status).toBe(200);
      const j = await res.json();
      expect(j.upserted).toBe(3);
      expect(j.projects.map((p: { slug: string }) => p.slug)).toEqual([
        "zebra-live",
        "alpha-building",
        "beta-paused",
      ]);
      expect(upsertProjects).toHaveBeenCalledTimes(1);
    });

    it("accepts an empty array as a no-op", async () => {
      const res = await PUT(put({ projects: [] }, auth));
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({ upserted: 0, projects: [] });
    });

    it("is idempotent: the same body twice changes nothing the second time", async () => {
      const first = await PUT(put(body, auth));
      expect(first.status).toBe(200);
      expect((await first.json()).upserted).toBe(3);
      const afterFirst = await (await GET()).json();

      const second = await PUT(put(body, auth));
      expect(second.status).toBe(200);
      const j2 = await second.json();
      expect(j2.upserted).toBe(0);
      expect(j2.projects).toEqual(afterFirst);

      const afterSecond = await (await GET()).json();
      expect(afterSecond).toEqual(afterFirst);
    });

    it("updates a changed row and counts only that row", async () => {
      await PUT(put(body, auth));
      const changed = { ...fixtureProjects[0], name: "Zebra Live Renamed" };
      const res = await PUT(put({ projects: [changed, fixtureProjects[1]] }, auth));
      const j = await res.json();
      expect(j.upserted).toBe(1);
      expect(j.projects.find((p: { slug: string }) => p.slug === "zebra-live").name).toBe(
        "Zebra Live Renamed",
      );
    });

    it("never deletes rows that are missing from the body", async () => {
      await PUT(put({ projects: [fixtureProjects[0], fixtureProjects[1]] }, auth));
      expect(state.rows.size).toBe(2);

      const res = await PUT(put({ projects: [fixtureProjects[0]] }, auth));
      expect(res.status).toBe(200);
      expect((await res.json()).upserted).toBe(0);

      const rows = await (await GET()).json();
      const slugs = rows.map((p: { slug: string }) => p.slug);
      expect(slugs).toContain("alpha-building");
      expect(slugs).toContain("zebra-live");
      expect(state.rows.size).toBe(2);
    });

    // The DB's CHECK constraints are case-sensitive `like 'https://github.com/%'` /
    // `like 'https://%'`, so a case-variant URL must reach the repo layer canonicalized
    // rather than blowing up as a constraint violation (500).
    it("canonicalizes uppercase scheme/host URLs before handing them to the repo", async () => {
      const res = await PUT(
        put(
          {
            projects: [
              {
                ...fixtureProjects[0],
                repo_url: "HTTPS://GitHub.COM:443/Example/zebra-live",
                live_url: "HTTPS://Zebra.Example.COM",
              },
            ],
          },
          auth,
        ),
      );
      expect(res.status).toBe(200);
      expect(upsertProjects).toHaveBeenCalledTimes(1);

      const [written] = vi.mocked(upsertProjects).mock.calls[0];
      expect(written[0].repo_url).toBe("https://github.com/Example/zebra-live");
      expect(written[0].live_url).toBe("https://zebra.example.com");

      // And the canonical form is what the store now holds.
      const rows = await (await GET()).json();
      expect(rows[0].repo_url).toBe("https://github.com/Example/zebra-live");
      expect(rows[0].live_url).toBe("https://zebra.example.com");
    });

    it("accepts uppercase URLs that the DB check would otherwise reject", async () => {
      const res = await PUT(
        put({ projects: [{ ...fixtureProjects[1], live_url: "HTTPS://Example.COM" }] }, auth),
      );
      expect(res.status).toBe(200);
      const j = await res.json();
      expect(j.projects[0].live_url).toBe("https://example.com");
    });

    it("stays idempotent when the same uppercase body is PUT twice", async () => {
      const upper = {
        projects: [
          {
            ...fixtureProjects[0],
            repo_url: "HTTPS://GitHub.com/example/zebra-live",
            live_url: "HTTPS://Zebra.example.com",
          },
        ],
      };
      expect((await PUT(put(upper, auth))).status).toBe(200);
      const second = await PUT(put(upper, auth));
      expect(second.status).toBe(200);
      // Canonicalization is deterministic, so the second write is a no-op.
      expect((await second.json()).upserted).toBe(0);
    });
  });

  describe("GET", () => {
    it("returns an empty list when there is nothing", async () => {
      const res = await GET();
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual([]);
    });

    it("orders live, then building, then paused", async () => {
      const projects = [
        { slug: "p", name: "P", status: "paused", sort_order: 0 },
        { slug: "b", name: "B", status: "building", sort_order: 0 },
        { slug: "l", name: "L", status: "live", sort_order: 99 },
      ];
      await PUT(put({ projects }, auth));
      const rows = await (await GET()).json();
      expect(rows.map((p: { slug: string }) => p.slug)).toEqual(["l", "b", "p"]);
    });

    it("orders within a status by sort_order, then name", async () => {
      const live = (slug: string, name: string, sort_order: number) => ({
        slug,
        name,
        status: "live",
        sort_order,
      });
      await PUT(
        put(
          {
            projects: [
              live("zulu", "Zulu", 2),
              live("yankee", "Yankee", 1),
              live("alpha", "Alpha", 1),
            ],
          },
          auth,
        ),
      );
      const rows = await (await GET()).json();
      // sort_order 1 first, and within that tie Alpha before Yankee; then sort_order 2.
      expect(rows.map((p: { slug: string }) => p.slug)).toEqual(["alpha", "yankee", "zulu"]);
    });

    it("is public: no token required", async () => {
      delete process.env.AGENT_API_TOKEN;
      const res = await GET();
      expect(res.status).toBe(200);
    });
  });

  describe("DELETE", () => {
    it("deletes an existing project, then 404s on the second attempt", async () => {
      await PUT(put(body, auth));

      const first = await DELETE(del("zebra-live", auth));
      expect(first.status).toBe(200);
      expect(await first.json()).toEqual({ deleted: "zebra-live" });

      const rows = await (await GET()).json();
      expect(rows.map((p: { slug: string }) => p.slug)).not.toContain("zebra-live");
      expect(rows).toHaveLength(2);

      const second = await DELETE(del("zebra-live", auth));
      expect(second.status).toBe(404);
      expect(await second.json()).toEqual({ error: "not found" });
    });

    it("400 when the slug query param is missing", async () => {
      const res = await DELETE(del(undefined, auth));
      expect(res.status).toBe(400);
      const j = await res.json();
      expect(j.error).toBe("invalid slug");
      expect(Array.isArray(j.issues)).toBe(true);
      expectNothingWritten();
    });

    it("400 when the slug is empty or malformed", async () => {
      for (const s of ["", "Bad Slug", "a_b"]) {
        const res = await DELETE(del(s, auth));
        expect(res.status).toBe(400);
        expect((await res.json()).error).toBe("invalid slug");
      }
      expectNothingWritten();
    });
  });
});
