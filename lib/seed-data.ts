import data from "./seed-data.json";
import type { Post } from "./types";

/** Seed fixtures as full Post objects (same JSON the seed script inserts). */
export const seedPosts: Post[] = data.map((p, i) => ({
  id: `00000000-0000-0000-0000-00000000000${i + 1}`,
  type: p.type as Post["type"],
  title: p.title,
  url: p.url,
  embed_provider: p.embed_provider as Post["embed_provider"],
  body: p.body,
  tags: p.tags,
  published_at: new Date(Date.UTC(2026, 11, 10 - i)).toISOString(),
  source: "jordan",
  created_at: new Date(Date.UTC(2026, 11, 10)).toISOString(),
  updated_at: new Date(Date.UTC(2026, 11, 10)).toISOString(),
}));
