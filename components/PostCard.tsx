import Link from "next/link";
import type { Post } from "@/lib/types";
import { EmbedPost } from "./EmbedPost";
import { LinkCard } from "./LinkCard";
import { WriteupPost } from "./WriteupPost";

const TYPE_LABEL: Record<Post["type"], string> = {
  embed: "Video",
  link: "Link",
  writeup: "Write-up",
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function PostCard({ post }: { post: Post }) {
  return (
    <article className="rounded-xl border border-gray-800 bg-gray-900/60 p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-400">
        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-medium text-sky-300">
          {TYPE_LABEL[post.type]}
        </span>
        <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
        {post.source && post.source !== "jordan" ? <span>via {post.source}</span> : null}
      </div>

      {post.type === "embed" ? (
        <EmbedPost post={post} />
      ) : post.type === "link" ? (
        <LinkCard post={post} />
      ) : (
        <WriteupPost post={post} />
      )}

      {post.tags.length > 0 ? (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tags">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link
                href={`/?tag=${encodeURIComponent(tag)}`}
                className="inline-block rounded-full bg-gray-800 px-2.5 py-0.5 text-xs text-gray-300 hover:bg-gray-700"
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
