import type { Project, ProjectStatus } from "@/lib/projects";

const STATUS_LABEL: Record<ProjectStatus, string> = {
  live: "Live",
  building: "Building",
  paused: "Paused",
};

const STATUS_BADGE: Record<ProjectStatus, string> = {
  live: "bg-emerald-500/15 text-emerald-300",
  building: "bg-amber-500/15 text-amber-300",
  paused: "bg-gray-700/60 text-gray-300",
};

const LINK_BASE =
  "inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition-colors";

export function ProjectCard({ project }: { project: Project }) {
  const tagline = project.tagline.trim();
  const statusLabel = STATUS_LABEL[project.status] ?? "Unknown";
  const badgeClass = STATUS_BADGE[project.status] ?? "bg-gray-800 text-gray-400";

  return (
    <article className="flex h-full flex-col rounded-xl border border-gray-800 bg-gray-900/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="min-w-0 break-words text-lg font-semibold text-white">{project.name}</h2>
        <span className="sr-only">Status: {statusLabel}</span>
        <span
          data-testid="status-badge"
          aria-label={`Status: ${statusLabel}`}
          aria-hidden="true"
          className={`rounded-full px-2 py-0.5 text-xs font-medium ${badgeClass}`}
        >
          {statusLabel}
        </span>
      </div>

      {tagline ? (
        <p className="mt-2 break-words text-sm text-gray-300">{tagline}</p>
      ) : null}

      <div className="mt-auto flex flex-wrap gap-2 pt-3">
        {project.live_url ? (
          <a
            href={project.live_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Live site for ${project.name}`}
            className={`${LINK_BASE} bg-sky-500 text-gray-950 hover:bg-sky-400`}
          >
            Live site
          </a>
        ) : null}
        {project.repo_url ? (
          <a
            href={project.repo_url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Code for ${project.name}`}
            className={`${LINK_BASE} border border-gray-700 bg-gray-800 text-gray-200 hover:bg-gray-700`}
          >
            Code
          </a>
        ) : null}
      </div>
    </article>
  );
}
