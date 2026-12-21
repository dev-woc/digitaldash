import type { Metadata } from "next";
import Link from "next/link";
import { FilterChips } from "@/components/FilterChips";
import { PostCard } from "@/components/PostCard";
import { emptyStateCopy, feedTitle, filterLabel, parseFeedFilter } from "@/lib/feed-filter";
import { listPosts } from "@/lib/posts-repo";
import type { Post } from "@/lib/types";

export const dynamic = "force-dynamic";

type FeedSearchParams = Promise<{ type?: string | string[]; tag?: string | string[] }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: FeedSearchParams;
}): Promise<Metadata> {
  const filter = parseFeedFilter(await searchParams);
  return { title: feedTitle(filter) };
}

export default async function Home({ searchParams }: { searchParams: FeedSearchParams }) {
  const filter = parseFeedFilter(await searchParams);
  const { type, tag } = filter;

  let posts: Post[] = [];
  let failed = false;
  try {
    posts = await listPosts({ type, tag });
  } catch (err) {
    console.error("listPosts failed", err);
    failed = true;
  }

  const label = filterLabel(filter);
  const filtered = label !== undefined;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Feed</h1>
        <p className="text-sm text-gray-400">Videos, links and write-ups from Jordan and the agents.</p>
        {filtered ? <p className="break-words text-sm text-sky-300">Showing: {label}</p> : null}
      </div>

      <FilterChips type={type} tag={tag} />

      {failed ? (
        <div role="alert" className="rounded-lg border border-red-800 bg-red-950/50 p-4 text-sm text-red-200">
          Couldn&apos;t load posts right now. Please try again shortly.
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-lg border border-gray-800 p-8 text-center text-gray-400">
          <p className="break-words text-base">{emptyStateCopy(filter)}</p>
          {filtered ? (
            <p className="mt-2">
              <Link href="/" className="inline-flex min-h-11 items-center text-sky-300 underline">
                Show all posts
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
