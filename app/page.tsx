import Link from "next/link";
import { FilterChips } from "@/components/FilterChips";
import { PostCard } from "@/components/PostCard";
import { listPosts } from "@/lib/posts-repo";
import type { Post, PostType } from "@/lib/types";

export const dynamic = "force-dynamic";

type Param = string | string[] | undefined;

const first = (v: Param): string | undefined => (Array.isArray(v) ? v[0] : v);

const TYPES: readonly PostType[] = ["embed", "link", "writeup"];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ type?: string | string[]; tag?: string | string[] }>;
}) {
  const sp = await searchParams;
  const rawType = first(sp.type);
  const type = TYPES.find((t) => t === rawType);
  const rawTag = first(sp.tag)?.trim().toLowerCase();
  const tag = rawTag && rawTag.length <= 32 ? rawTag : undefined;

  let posts: Post[] = [];
  let failed = false;
  try {
    posts = await listPosts({ type, tag });
  } catch (err) {
    console.error("listPosts failed", err);
    failed = true;
  }

  const filtered = Boolean(type || tag);

  return (
    <div className="space-y-6">
      <FilterChips type={type} tag={tag} />

      {failed ? (
        <div role="alert" className="rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm text-red-200">
          Couldn&apos;t load posts right now. Please try again shortly.
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-lg border border-gray-800 p-8 text-center text-gray-400">
          <p className="text-base">Nothing here yet.</p>
          {filtered ? (
            <p className="mt-2">
              <Link href="/" className="text-sky-300 underline">
                Clear filters
              </Link>
            </p>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
