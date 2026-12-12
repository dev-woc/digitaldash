import { describe, it, expect } from "vitest";
import {
  PROJECT_STATUSES,
  ProjectInput,
  ProjectsPutBody,
  sortProjects,
  type Project,
  type ProjectInputParsed,
} from "@/lib/projects";
import { fixtureProjects } from "./fixtures/projects";

const base = {
  slug: "my-project",
  name: "My Project",
  tagline: "A tagline",
  status: "live" as const,
  repo_url: "https://github.com/example/my-project",
  live_url: "https://my-project.example.com",
  sort_order: 3,
};

const project = (over: Partial<Project> = {}): Project => ({
  ...base,
  status: "live",
  updated_at: "2026-01-01T00:00:00.000Z",
  ...over,
});

describe("ProjectInput", () => {
  it("accepts a full valid object", () => {
    const r = ProjectInput.parse(base);
    expect(r).toEqual(base);
  });

  it("accepts a minimal object and fills defaults", () => {
    const r = ProjectInput.parse({ slug: "a", name: "A", status: "paused" });
    expect(r).toEqual({
      slug: "a",
      name: "A",
      tagline: "",
      status: "paused",
      repo_url: null,
      live_url: null,
      sort_order: 0,
    });
  });

  it("exposes the three statuses", () => {
    expect(PROJECT_STATUSES).toEqual(["building", "live", "paused"]);
    for (const s of PROJECT_STATUSES) {
      expect(ProjectInput.safeParse({ slug: "a", name: "A", status: s }).success).toBe(true);
    }
  });

  it("trims slug, name and tagline", () => {
    const r = ProjectInput.parse({ ...base, slug: "  my-project  ", name: "  My Project  " });
    expect(r.slug).toBe("my-project");
    expect(r.name).toBe("My Project");
    expect(ProjectInput.parse({ ...base, tagline: "  hi  " }).tagline).toBe("hi");
  });

  describe("slug", () => {
    it.each(["Bad Slug", "a_b", "UPPER", "with.dot", "sla/sh", "emoji-🎉", "sp ace"])(
      "rejects %j",
      (slug) => {
        expect(ProjectInput.safeParse({ ...base, slug }).success).toBe(false);
      },
    );

    // The spec's regex is ^[a-z0-9-]+$, which permits hyphens at either end.
    it("accepts hyphen-only slugs, matching the regex and the DB check constraint", () => {
      for (const slug of ["-leading", "trailing-", "a-b-c", "---"]) {
        expect(ProjectInput.safeParse({ ...base, slug }).success).toBe(true);
      }
    });

    it("rejects empty and over-long slugs", () => {
      expect(ProjectInput.safeParse({ ...base, slug: "" }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, slug: "a".repeat(65) }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, slug: "a".repeat(64) }).success).toBe(true);
    });
  });

  describe("name and tagline", () => {
    it("rejects empty or over-long names", () => {
      expect(ProjectInput.safeParse({ ...base, name: "" }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, name: " " }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, name: "x".repeat(101) }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, name: "x".repeat(100) }).success).toBe(true);
    });

    it("allows 160-char taglines but not 161", () => {
      expect(ProjectInput.safeParse({ ...base, tagline: "x".repeat(160) }).success).toBe(true);
      expect(ProjectInput.safeParse({ ...base, tagline: "x".repeat(161) }).success).toBe(false);
    });
  });

  describe("status", () => {
    it("rejects unknown statuses", () => {
      expect(ProjectInput.safeParse({ ...base, status: "archived" }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, status: "" }).success).toBe(false);
    });
  });

  describe("repo_url", () => {
    it.each(["", null, undefined])("normalizes %j to null", (v) => {
      const r = ProjectInput.parse({ ...base, repo_url: v });
      expect(r.repo_url).toBeNull();
    });

    it("accepts an https github repo URL", () => {
      expect(ProjectInput.parse(base).repo_url).toBe("https://github.com/example/my-project");
    });

    it("rejects non-github hosts, subdomain lookalikes and http", () => {
      for (const v of [
        "https://gitlab.com/example/my-project",
        "https://github.com.evil.com/x",
        "https://evil.com/github.com/x",
        "http://github.com/example/my-project",
        "https://raw.githubusercontent.com/example/my-project/main/README.md",
        "not a url",
      ]) {
        expect(ProjectInput.safeParse({ ...base, repo_url: v }).success).toBe(false);
      }
    });

    it("rejects a bare github.com with no path and one with credentials", () => {
      expect(ProjectInput.safeParse({ ...base, repo_url: "https://github.com" }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, repo_url: "https://github.com/" }).success).toBe(false);
      expect(
        ProjectInput.safeParse({ ...base, repo_url: "https://user:pass@github.com/a/b" }).success,
      ).toBe(false);
      expect(
        ProjectInput.safeParse({ ...base, repo_url: "https://user@github.com/a/b" }).success,
      ).toBe(false);
    });

    it("rejects over-long values with the repo_url message", () => {
      const long = `https://github.com/${"a".repeat(2100)}`;
      const r = ProjectInput.safeParse({ ...base, repo_url: long });
      expect(r.success).toBe(false);
      if (!r.success) {
        expect(r.error.issues[0].message).toBe("repo_url must be an https://github.com/... URL");
      }
    });

    // The DB check is `repo_url like 'https://github.com/%'` -- case-sensitive -- so an
    // uppercase scheme/host that passes `new URL` must still be stored in canonical form.
    it("canonicalizes an uppercase scheme and host", () => {
      expect(ProjectInput.parse({ ...base, repo_url: "HTTPS://GitHub.com/dev-woc/digitaldash" }).repo_url).toBe(
        "https://github.com/dev-woc/digitaldash",
      );
    });

    it("canonicalizes an uppercase host and drops the default :443 port", () => {
      expect(ProjectInput.parse({ ...base, repo_url: "https://GITHUB.COM:443/dev-woc/x" }).repo_url).toBe(
        "https://github.com/dev-woc/x",
      );
    });

    it("trims surrounding whitespace before canonicalizing", () => {
      expect(
        ProjectInput.parse({ ...base, repo_url: "  HTTPS://GitHub.com/dev-woc/x  " }).repo_url,
      ).toBe("https://github.com/dev-woc/x");
    });

    it("leaves an already-canonical repo URL byte-for-byte unchanged", () => {
      for (const v of [
        "https://github.com/example/my-project",
        "https://github.com/example/my-project/tree/main?tab=readme#install",
      ]) {
        expect(ProjectInput.parse({ ...base, repo_url: v }).repo_url).toBe(v);
      }
    });

    it("still rejects uppercase-scheme non-github hosts and http", () => {
      for (const v of ["HTTP://example.com", "https://GitLab.com/x", "HTTP://GitHub.com/a/b"]) {
        expect(ProjectInput.safeParse({ ...base, repo_url: v }).success).toBe(false);
      }
    });

    // The migration's CHECK constraints are plain case-sensitive prefix matches:
    //   repo_url like 'https://github.com/%'   live_url like 'https://%'
    // Anything this schema accepts must therefore serialize into that shape, or the
    // insert 500s. Assert the invariant directly rather than trusting each case.
    it("only ever emits values that satisfy the DB CHECK constraints", () => {
      const repoCases = [
        "HTTPS://GitHub.com/dev-woc/digitaldash",
        "https://GITHUB.COM:443/dev-woc/x",
        "https://github.com/example/my-project",
        "https://github.com/example/my-project/tree/main?tab=readme#install",
        "  HTTPS://GitHub.com/dev-woc/x  ",
      ];
      for (const v of repoCases) {
        const out = ProjectInput.parse({ ...base, repo_url: v }).repo_url;
        expect(out).not.toBeNull();
        expect(out!.startsWith("https://github.com/")).toBe(true);
      }

      const liveCases = [
        "HTTPS://Example.COM",
        "https://example.com/",
        "https://EXAMPLE.com:443/A/b?q=1#f",
        "https://sub.example.co.uk:8443/x",
      ];
      for (const v of liveCases) {
        const out = ProjectInput.parse({ ...base, live_url: v }).live_url;
        expect(out).not.toBeNull();
        expect(out!.startsWith("https://")).toBe(true);
      }
    });
  });

  describe("live_url", () => {
    it.each(["", null, undefined])("normalizes %j to null", (v) => {
      const r = ProjectInput.parse({ ...base, live_url: v });
      expect(r.live_url).toBeNull();
    });

    it("accepts any https URL", () => {
      for (const v of [
        "https://example.com",
        "https://example.com/deep/path?q=1#frag",
        "https://sub.example.co.uk:8443/x",
      ]) {
        expect(ProjectInput.safeParse({ ...base, live_url: v }).success).toBe(true);
      }
    });

    it("rejects non-https schemes, credentials and over-long values", () => {
      for (const v of [
        "http://example.com",
        "javascript:alert(1)",
        "ftp://example.com",
        "data:text/html,<h1>x</h1>",
        "not a url",
        "https://user:pass@example.com",
        `https://example.com/${"a".repeat(2100)}`,
      ]) {
        expect(ProjectInput.safeParse({ ...base, live_url: v }).success).toBe(false);
      }
    });

    // The DB check is `live_url like 'https://%'` -- case-sensitive.
    it("canonicalizes an uppercase scheme and host", () => {
      expect(ProjectInput.parse({ ...base, live_url: "HTTPS://Example.COM" }).live_url).toBe(
        "https://example.com",
      );
    });

    it("does not add a trailing slash the input did not have", () => {
      expect(ProjectInput.parse({ ...base, live_url: "HTTPS://Example.COM" }).live_url).toBe(
        "https://example.com",
      );
      expect(ProjectInput.parse({ ...base, live_url: "https://example.com" }).live_url).toBe(
        "https://example.com",
      );
    });

    it("keeps an explicit trailing slash", () => {
      expect(ProjectInput.parse({ ...base, live_url: "https://example.com/" }).live_url).toBe(
        "https://example.com/",
      );
      expect(ProjectInput.parse({ ...base, live_url: "HTTPS://Example.COM/" }).live_url).toBe(
        "https://example.com/",
      );
    });

    it("canonicalizes host case and the default port while keeping path, query and hash", () => {
      expect(ProjectInput.parse({ ...base, live_url: "https://EXAMPLE.com:443/A/b?q=1#f" }).live_url).toBe(
        "https://example.com/A/b?q=1#f",
      );
    });

    it("keeps a non-default port", () => {
      expect(ProjectInput.parse({ ...base, live_url: "https://sub.example.co.uk:8443/x" }).live_url).toBe(
        "https://sub.example.co.uk:8443/x",
      );
    });

    it("leaves an already-canonical live URL byte-for-byte unchanged", () => {
      for (const v of [
        "https://example.com",
        "https://example.com/deep/path?q=1#frag",
        "https://sub.example.co.uk:8443/x",
        "https://zebra.example.com",
      ]) {
        expect(ProjectInput.parse({ ...base, live_url: v }).live_url).toBe(v);
      }
    });
  });

  describe("sort_order", () => {
    it("requires an integer in range", () => {
      expect(ProjectInput.safeParse({ ...base, sort_order: 1.5 }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, sort_order: "3" }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, sort_order: 100001 }).success).toBe(false);
      expect(ProjectInput.safeParse({ ...base, sort_order: -100001 }).success).toBe(false);
      expect(ProjectInput.parse({ ...base, sort_order: -100000 }).sort_order).toBe(-100000);
      expect(ProjectInput.parse({ ...base, sort_order: 100000 }).sort_order).toBe(100000);
    });
  });

  it("rejects unknown keys", () => {
    const r = ProjectInput.safeParse({ ...base, id: "1" });
    expect(r.success).toBe(false);
  });

  it("keeps the declared output shape", () => {
    const r: ProjectInputParsed = ProjectInput.parse({ slug: "a", name: "A", status: "live" });
    expect(r.repo_url).toBeNull();
    expect(r.live_url).toBeNull();
    expect(r.tagline).toBe("");
    expect(r.sort_order).toBe(0);
  });
});

describe("ProjectsPutBody", () => {
  it("accepts the fixtures", () => {
    expect(ProjectsPutBody.safeParse({ projects: fixtureProjects }).success).toBe(true);
  });

  it("accepts an empty array", () => {
    const r = ProjectsPutBody.parse({ projects: [] });
    expect(r.projects).toEqual([]);
  });

  it("requires the projects key and rejects unknown keys", () => {
    expect(ProjectsPutBody.safeParse({}).success).toBe(false);
    expect(ProjectsPutBody.safeParse({ projects: [], extra: 1 }).success).toBe(false);
  });

  it("caps the array at 200", () => {
    const many = Array.from({ length: 201 }, (_, i) => ({
      slug: `p-${i}`,
      name: `P ${i}`,
      status: "live",
    }));
    expect(ProjectsPutBody.safeParse({ projects: many.slice(0, 200) }).success).toBe(true);
    expect(ProjectsPutBody.safeParse({ projects: many }).success).toBe(false);
  });

  it("flags duplicate slugs at the later index", () => {
    const r = ProjectsPutBody.safeParse({
      projects: [
        { slug: "dupe", name: "A", status: "live" },
        { slug: "other", name: "B", status: "live" },
        { slug: "dupe", name: "C", status: "live" },
      ],
    });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(r.error.issues).toHaveLength(1);
      expect(r.error.issues[0].path).toEqual(["projects", 2, "slug"]);
    }
  });

  it("does not flag distinct slugs", () => {
    const r = ProjectsPutBody.safeParse({
      projects: [
        { slug: "a", name: "A", status: "live" },
        { slug: "b", name: "B", status: "live" },
      ],
    });
    expect(r.success).toBe(true);
  });
});

describe("sortProjects", () => {
  it("orders live, then building, then paused regardless of input order", () => {
    const input = [
      project({ slug: "p", status: "paused" }),
      project({ slug: "b", status: "building" }),
      project({ slug: "l", status: "live" }),
    ];
    expect(sortProjects(input).map((p) => p.slug)).toEqual(["l", "b", "p"]);
  });

  it("orders by sort_order within a status, then by name", () => {
    const input = [
      project({ slug: "c", name: "Charlie", sort_order: 2 }),
      project({ slug: "b", name: "Bravo", sort_order: 1 }),
      project({ slug: "a", name: "Alpha", sort_order: 1 }),
    ];
    expect(sortProjects(input).map((p) => p.slug)).toEqual(["a", "b", "c"]);
  });

  it("breaks name ties by slug", () => {
    const input = [
      project({ slug: "z", name: "Same" }),
      project({ slug: "a", name: "Same" }),
    ];
    expect(sortProjects(input).map((p) => p.slug)).toEqual(["a", "z"]);
  });

  it("orders names by code unit, not locale collation", () => {
    const input = [
      project({ slug: "u", name: "apple" }),
      project({ slug: "l", name: "Banana" }),
      project({ slug: "d", name: "cherry" }),
    ];
    // "B" (0x42) sorts before lowercase letters under code-unit comparison.
    expect(sortProjects(input).map((p) => p.name)).toEqual(["Banana", "apple", "cherry"]);
  });

  it("is stable and does not mutate its input", () => {
    const input = [project({ slug: "b", name: "B" }), project({ slug: "a", name: "A" })];
    const snapshot = [...input];
    const out = sortProjects(input);
    expect(input).toEqual(snapshot);
    expect(out).not.toBe(input);
    expect(sortProjects(out)).toEqual(out);
  });

  it("handles an empty list", () => {
    expect(sortProjects([])).toEqual([]);
  });

  it("sorts the fixtures into the documented order", () => {
    expect(sortProjects(fixtureProjects as unknown as Project[]).map((p) => p.slug)).toEqual([
      "zebra-live",
      "alpha-building",
      "beta-paused",
    ]);
  });
});
