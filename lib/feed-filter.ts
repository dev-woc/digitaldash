import type { PostType } from "@/lib/types";

export type FeedFilter = { type?: PostType; tag?: string };

type Param = string | string[] | undefined;

const first = (v: Param): string | undefined => (Array.isArray(v) ? v[0] : v);

const TYPES: readonly PostType[] = ["embed", "link", "writeup"];

/** Labels match the filter chips in components/FilterChips.tsx. */
export const TYPE_PLURAL: Record<PostType, string> = {
  embed: "Videos",
  link: "Links",
  writeup: "Write-ups",
};

const SEP = " · ";

export function parseFeedFilter(sp: {
  type?: string | string[];
  tag?: string | string[];
}): FeedFilter {
  const rawType = first(sp.type);
  const type = TYPES.find((t) => t === rawType);
  const rawTag = first(sp.tag)?.trim().toLowerCase();
  const tag = rawTag && rawTag.length <= 32 ? rawTag : undefined;
  return { type, tag };
}

export function filterLabel(f: FeedFilter): string | undefined {
  const parts: string[] = [];
  if (f.type) parts.push(TYPE_PLURAL[f.type]);
  if (f.tag) parts.push(`#${f.tag}`);
  return parts.length ? parts.join(SEP) : undefined;
}

export function emptyStateCopy(f: FeedFilter): string {
  if (!f.type && !f.tag) return "Nothing here yet.";
  const noun = f.type ? TYPE_PLURAL[f.type].toLowerCase() : "posts";
  if (!f.tag) return `No ${noun} yet.`;
  return `No ${noun} tagged #${f.tag} yet.`;
}

export function feedTitle(f: FeedFilter): string {
  const label = filterLabel(f);
  return label ? `${label}${SEP}DigitalDash` : "DigitalDash";
}
