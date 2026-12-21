import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("@/lib/projects-repo", () => ({
  listProjects: vi.fn(async () => {
    throw new Error("db down");
  }),
}));

import { GET } from "@/app/api/projects/route";

describe("GET /api/projects when the repo throws", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 500 with an error body instead of throwing", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    const res = await GET();

    expect(res.status).toBe(500);
    const json = await res.json();
    expect(json).toHaveProperty("error");
    expect(spy).toHaveBeenCalled();
  });
});
