import { z } from "zod";
import { parseEmbedUrl } from "./embed";

const httpUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => {
    try {
      const u = new URL(v);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }, "must be a valid http(s) URL");

const emptyToUndef = (v: unknown) => (v === "" || v === null ? undefined : v);

export const PostInput = z
  .object({
    type: z.enum(["embed", "link", "writeup"]),
    title: z.string().trim().min(1).max(200),
    url: z.preprocess(emptyToUndef, httpUrl.optional()),
    body: z.preprocess(emptyToUndef, z.string().max(5000).optional()),
    tags: z.array(z.string().trim().toLowerCase().min(1).max(32)).max(10).default([]),
    published_at: z.preprocess(emptyToUndef, z.iso.datetime({ offset: true }).optional()),
    source: z.preprocess(emptyToUndef, z.string().trim().min(1).max(64).optional()),
  })
  .superRefine((v, ctx) => {
    if ((v.type === "embed" || v.type === "link") && !v.url) {
      ctx.addIssue({ code: "custom", path: ["url"], message: "url is required" });
    }
    if (v.type === "writeup" && !v.body) {
      ctx.addIssue({ code: "custom", path: ["body"], message: "body is required" });
    }
    if (v.type === "embed" && v.url && !parseEmbedUrl(v.url)) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "embed url must be a YouTube or TikTok video URL",
      });
    }
  })
  .transform((v) => ({
    ...v,
    url: v.type === "writeup" ? null : (v.url ?? null),
    body: v.body ?? null,
    embed_provider: v.type === "embed" && v.url ? (parseEmbedUrl(v.url)?.provider ?? null) : null,
  }));

export type PostInputParsed = z.output<typeof PostInput>;

/** Parse tags from a comma-separated string (admin form). */
export function splitTags(s: string): string[] {
  return s
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}
