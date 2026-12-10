import { getSql } from "./db";
import type { Post, PostType } from "./types";
import type { PostInputParsed } from "./validation";

type Row = Record<string, unknown>;

function toPost(r: Row): Post {
  const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
  return {
    id: String(r.id),
    type: r.type as PostType,
    title: String(r.title),
    url: (r.url as string | null) ?? null,
    embed_provider: (r.embed_provider as Post["embed_provider"]) ?? null,
    body: (r.body as string | null) ?? null,
    tags: (r.tags as string[]) ?? [],
    published_at: iso(r.published_at),
    source: String(r.source),
    created_at: iso(r.created_at),
    updated_at: iso(r.updated_at),
  };
}

// All queries use $n placeholders with a params array; no user input is concatenated into SQL.

export async function listPosts(filter: { type?: PostType; tag?: string } = {}): Promise<Post[]> {
  const rows = (await getSql().query(
    `select * from posts
     where ($1::text is null or type = $1)
       and ($2::text is null or $2 = any(tags))
     order by published_at desc, created_at desc`,
    [filter.type ?? null, filter.tag ?? null],
  )) as Row[];
  return rows.map(toPost);
}

export async function getPost(id: string): Promise<Post | null> {
  const rows = (await getSql().query("select * from posts where id = $1", [id])) as Row[];
  return rows[0] ? toPost(rows[0]) : null;
}

/** `source` overrides input.source (the agent API forces a non-jordan source). */
export async function createPost(input: PostInputParsed, source?: string): Promise<Post> {
  const rows = (await getSql().query(
    `insert into posts (type, title, url, embed_provider, body, tags, published_at, source)
     values ($1, $2, $3, $4, $5, $6, coalesce($7::timestamptz, now()), $8)
     returning *`,
    [
      input.type,
      input.title,
      input.url,
      input.embed_provider,
      input.body,
      input.tags,
      input.published_at ?? null,
      source ?? input.source ?? "jordan",
    ],
  )) as Row[];
  return toPost(rows[0]);
}

export async function updatePost(id: string, input: PostInputParsed): Promise<Post | null> {
  const rows = (await getSql().query(
    `update posts set type = $2, title = $3, url = $4, embed_provider = $5, body = $6,
       tags = $7, published_at = coalesce($8::timestamptz, published_at), updated_at = now()
     where id = $1 returning *`,
    [
      id,
      input.type,
      input.title,
      input.url,
      input.embed_provider,
      input.body,
      input.tags,
      input.published_at ?? null,
    ],
  )) as Row[];
  return rows[0] ? toPost(rows[0]) : null;
}

export async function deletePost(id: string): Promise<boolean> {
  const rows = (await getSql().query("delete from posts where id = $1 returning id", [id])) as Row[];
  return rows.length > 0;
}
