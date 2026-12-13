"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { safeEqual } from "@/lib/auth";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, signSession, verifySession } from "@/lib/admin-session";
import { PostInput, splitTags } from "@/lib/validation";
import { createPost, deletePost, updatePost } from "@/lib/posts-repo";
import type { FormState } from "@/components/PostForm";

async function requireAdmin(): Promise<void> {
  const jar = await cookies();
  if (!verifySession(jar.get(SESSION_COOKIE)?.value)) {
    redirect("/admin/login");
  }
}

export async function loginAction(formData: FormData): Promise<void> {
  const expected = process.env.ADMIN_PASSWORD;
  const given = String(formData.get("password") ?? "");
  const ok = !!expected && !!process.env.ADMIN_SESSION_SECRET && safeEqual(given, expected);
  if (!ok) redirect("/admin/login?error=1");

  const jar = await cookies();
  jar.set(SESSION_COOKIE, signSession(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/admin/login");
}

function parseForm(formData: FormData) {
  const get = (k: string) => String(formData.get(k) ?? "");
  const published = get("published_at");
  let published_at: string | undefined;
  if (published) {
    const d = new Date(published + "Z");
    published_at = Number.isNaN(d.getTime()) ? published : d.toISOString();
  }
  const parsed = PostInput.safeParse({
    type: get("type"),
    title: get("title"),
    url: get("url"),
    body: get("body"),
    tags: splitTags(get("tags")),
    published_at,
    source: "jordan",
  });
  if (parsed.success) return { data: parsed.data } as const;
  const fieldErrors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = String(issue.path[0] ?? "form");
    fieldErrors[key] ??= issue.message;
  }
  return { state: { error: "Please fix the errors below.", fieldErrors } satisfies FormState } as const;
}

export async function createPostAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const r = parseForm(formData);
  if (!r.data) return r.state;
  await createPost(r.data, "jordan");
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function updatePostAction(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();
  const r = parseForm(formData);
  if (!r.data) return r.state;
  const updated = await updatePost(id, r.data);
  if (!updated) return { error: "Post not found." };
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deletePostAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await deletePost(id);
  revalidatePath("/");
  revalidatePath("/admin");
}
