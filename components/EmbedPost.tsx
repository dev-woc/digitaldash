import { parseEmbedUrl } from "@/lib/embed";
import type { Post } from "@/lib/types";

export function EmbedPost({ post }: { post: Post }) {
  const info = post.url ? parseEmbedUrl(post.url) : null;

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-white">{post.title}</h2>
      {info ? (
        info.provider === "tiktok" ? (
          <div className="mx-auto w-full max-w-sm" style={{ aspectRatio: "325 / 578" }}>
            <iframe
              src={info.embedSrc}
              title={post.title}
              className="h-full w-full rounded-lg border-0"
              allow="fullscreen"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <div className="aspect-video w-full">
            <iframe
              src={info.embedSrc}
              title={post.title}
              className="h-full w-full rounded-lg border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        )
      ) : post.url ? (
        <a
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all text-sky-300 underline"
        >
          {post.url}
        </a>
      ) : null}
      {post.body ? (
        <p className="whitespace-pre-line text-sm text-gray-300">{post.body}</p>
      ) : null}
    </div>
  );
}
