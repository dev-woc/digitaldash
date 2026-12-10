import type { Post } from "@/lib/types";

function hostOf(url: string | null): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

function excerpt(text: string, max = 200): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max).trimEnd()}…` : t;
}

export function LinkCard({ post }: { post: Post }) {
  const host = hostOf(post.url);
  const title = post.url ? (
    <a
      href={post.url}
      target="_blank"
      rel="noopener noreferrer"
      className="text-sky-300 hover:underline"
    >
      {post.title}
    </a>
  ) : (
    post.title
  );

  return (
    <div className="space-y-2">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {host ? <p className="text-sm text-gray-400">{host}</p> : null}
      {post.body ? <p className="text-sm text-gray-300">{excerpt(post.body)}</p> : null}
    </div>
  );
}
