import Link from "next/link";

const TYPES = [
  { value: undefined, label: "All" },
  { value: "embed", label: "Videos" },
  { value: "link", label: "Links" },
  { value: "writeup", label: "Write-ups" },
] as const;

function href(type?: string, tag?: string): string {
  const p = new URLSearchParams();
  if (type) p.set("type", type);
  if (tag) p.set("tag", tag);
  const qs = p.toString();
  return qs ? `/?${qs}` : "/";
}

const base =
  "inline-flex min-h-11 sm:min-h-8 items-center rounded-full px-3 py-1 text-sm transition-colors";

export function FilterChips({ type, tag }: { type?: string; tag?: string }) {
  return (
    <nav aria-label="Filter posts" className="flex flex-wrap items-center gap-2">
      {TYPES.map((t) => {
        const active = t.value === type || (!t.value && !type);
        return (
          <Link
            key={t.label}
            href={href(t.value, tag)}
            aria-current={active ? "page" : undefined}
            className={`${base} ${
              active
                ? "bg-sky-500 text-gray-950 font-medium"
                : "bg-gray-800 text-gray-300 hover:bg-gray-700"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
      {tag ? (
        <Link
          href={href(type)}
          aria-label={`Remove tag filter ${tag}`}
          className={`${base} border border-sky-500 text-sky-300 hover:bg-sky-500/10`}
        >
          #{tag} <span aria-hidden="true">&nbsp;×</span>
        </Link>
      ) : null}
    </nav>
  );
}
