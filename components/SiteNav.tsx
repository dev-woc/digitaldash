import Link from "next/link";

export function SiteNav() {
  return (
    <nav
      aria-label="Main"
      className="flex items-center gap-4 text-sm whitespace-nowrap"
    >
      <Link href="/" className="text-gray-300 hover:text-white">
        Feed
      </Link>
      <Link href="/projects" className="text-gray-300 hover:text-white">
        Projects
      </Link>
    </nav>
  );
}
