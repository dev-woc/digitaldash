"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ACTIVE =
  "text-white font-medium underline underline-offset-8 decoration-2 decoration-sky-400";
const INACTIVE = "text-gray-300 hover:text-white";

export function SiteNav() {
  const pathname = usePathname();
  const feedActive = pathname === "/";
  const projectsActive =
    pathname != null && (pathname === "/projects" || pathname.startsWith("/projects/"));

  return (
    <nav
      aria-label="Main"
      className="flex items-center gap-4 text-sm whitespace-nowrap"
    >
      <Link
        href="/"
        aria-current={feedActive ? "page" : undefined}
        className={feedActive ? ACTIVE : INACTIVE}
      >
        Feed
      </Link>
      <Link
        href="/projects"
        aria-current={projectsActive ? "page" : undefined}
        className={projectsActive ? ACTIVE : INACTIVE}
      >
        Projects
      </Link>
    </nav>
  );
}
