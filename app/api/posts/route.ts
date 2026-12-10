import { NextResponse } from "next/server";
import { isAgentAuthorized } from "@/lib/auth";
import { createPost, listPosts } from "@/lib/posts-repo";
import { PostInput } from "@/lib/validation";
import type { PostType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!isAgentAuthorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON", issues: [] }, { status: 400 });
  }

  const parsed = PostInput.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  // Agents may never post as the admin: force a non-"jordan" source.
  const requested = parsed.data.source?.trim();
  const source = requested && requested.toLowerCase() !== "jordan" ? requested : "agent";

  const post = await createPost(parsed.data, source);
  return NextResponse.json(post, { status: 201 });
}

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const t = sp.get("type");
  const type = t === "embed" || t === "link" || t === "writeup" ? (t as PostType) : undefined;
  const tag = sp.get("tag")?.trim().toLowerCase() || undefined;
  const posts = await listPosts({ type, tag });
  return NextResponse.json(posts);
}
