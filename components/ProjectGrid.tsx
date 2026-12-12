import { ProjectCard } from "@/components/ProjectCard";
import type { Project } from "@/lib/projects";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <div
        data-testid="projects-empty"
        className="rounded-lg border border-gray-800 p-8 text-center text-gray-400"
      >
        No projects yet.
      </div>
    );
  }

  return (
    <ul className="grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
      {projects.map((project) => (
        <li key={project.slug} className="h-full">
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
