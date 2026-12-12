import { ProjectGrid } from "@/components/ProjectGrid";
import type { Project } from "@/lib/projects";
import { listProjects } from "@/lib/projects-repo";

export const dynamic = "force-dynamic";

export const metadata = { title: "Projects · DigitalDash" };

export default async function ProjectsPage() {
  let projects: Project[] = [];
  let failed = false;
  try {
    projects = await listProjects();
  } catch (err) {
    console.error("listProjects failed", err);
    failed = true;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Projects</h1>
        <p className="text-sm text-gray-400">Everything dev-woc is building.</p>
      </div>

      {failed ? (
        <div
          role="alert"
          className="rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm text-red-200"
        >
          Couldn&apos;t load projects right now. Please try again shortly.
        </div>
      ) : (
        <ProjectGrid projects={projects} />
      )}
    </div>
  );
}
