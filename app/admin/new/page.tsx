import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "@/lib/admin-session";
import { PostForm } from "@/components/PostForm";
import { createPostAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const jar = await cookies();
  if (!verifySession(jar.get(SESSION_COOKIE)?.value)) redirect("/admin/login");
  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">New post</h1>
      <PostForm action={createPostAction} submitLabel="Create" />
    </section>
  );
}
