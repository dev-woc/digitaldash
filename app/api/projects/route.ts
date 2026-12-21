import { NextResponse } from "next/server";
import { isAgentAuthorized } from "@/lib/auth";
import { deleteProject, listProjects, upsertProjects } from "@/lib/projects-repo";
import { ProjectsPutBody, slugSchema } from "@/lib/projects";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(await listProjects());
  } catch (err) {
    console.error("listProjects failed", err);
    return NextResponse.json({ error: "failed to load projects" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  // Auth first: never read the body or touch the repo for an unauthorized caller.
  if (!isAgentAuthorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON", issues: [] }, { status: 400 });
  }

  const parsed = ProjectsPutBody.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const upserted = await upsertProjects(parsed.data.projects);
  return NextResponse.json({ upserted, projects: await listProjects() });
}

export async function DELETE(req: Request) {
  if (!isAgentAuthorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const raw = new URL(req.url).searchParams.get("slug");
  const parsed = slugSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid slug", issues: parsed.error.issues }, { status: 400 });
  }

  const deleted = await deleteProject(parsed.data);
  if (!deleted) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  return NextResponse.json({ deleted: parsed.data });
}
