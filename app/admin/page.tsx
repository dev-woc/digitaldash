import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "@/lib/admin-session";
import { listPosts } from "@/lib/posts-repo";
import { deletePostAction } from "./actions";
import { formatDate } from "@/lib/dates";
import { DeletePostForm } from "@/components/DeletePostForm";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const jar = await cookies();
  if (!verifySession(jar.get(SESSION_COOKIE)?.value)) redirect("/admin/login");

  const posts = await listPosts();
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Posts</h1>
        <a href="/admin/new" className="rounded-md bg-sky-500 px-3 py-1.5 text-sm font-medium text-gray-950 hover:bg-sky-400">
          New post
        </a>
      </div>
      {posts.length === 0 ? (
        <p className="text-sm text-gray-400">No posts yet.</p>
      ) : (
        <ul className="divide-y divide-gray-800">
          {posts.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{p.title}</p>
                <p className="text-xs text-neutral-400">
                  {p.type} · {p.source} · {formatDate(p.published_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3 text-sm">
                <a href={`/admin/${p.id}/edit`} className="underline">
                  Edit
                </a>
                <DeletePostForm action={deletePostAction} id={p.id} title={p.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
