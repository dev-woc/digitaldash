export type PostType = "embed" | "link" | "writeup";
export type EmbedProvider = "youtube" | "tiktok";

export interface Post {
  id: string;
  type: PostType;
  title: string;
  url: string | null;
  embed_provider: EmbedProvider | null;
  body: string | null;
  tags: string[];
  published_at: string;
  source: string;
  created_at: string;
  updated_at: string;
}
