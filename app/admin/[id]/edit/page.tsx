import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "@/lib/admin-session";
import { getPost } from "@/lib/posts-repo";
import { PostForm } from "@/components/PostForm";
import { updatePostAction } from "../../actions";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const jar = await cookies();
  if (!verifySession(jar.get(SESSION_COOKIE)?.value)) redirect("/admin/login");

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const post = await getPost(id);
  if (!post) notFound();

  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">Edit post</h1>
      <PostForm action={updatePostAction.bind(null, id)} post={post} submitLabel="Save" />
    </section>
  );
}
