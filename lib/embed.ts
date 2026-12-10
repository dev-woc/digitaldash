import type { EmbedProvider } from "./types";

export interface EmbedInfo {
  provider: EmbedProvider;
  id: string;
  embedSrc: string;
}

// Sources: https://support.google.com/youtube/answer/171780 (nocookie embed),
// https://developers.tiktok.com/doc/embed-player (player/v1/{post_id})
const YT_ID = /^[A-Za-z0-9_-]{6,20}$/;
const TT_ID = /^\d+$/;

export function parseEmbedUrl(raw: string): EmbedInfo | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m)\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  let ytId: string | undefined;
  if (host === "youtube.com") {
    if (parts[0] === "watch") ytId = u.searchParams.get("v") ?? undefined;
    else if (parts[0] === "shorts") ytId = parts[1];
  } else if (host === "youtu.be") {
    ytId = parts[0];
  }
  if (ytId && YT_ID.test(ytId)) {
    return {
      provider: "youtube",
      id: ytId,
      embedSrc: `https://www.youtube-nocookie.com/embed/${ytId}`,
    };
  }

  if (host === "tiktok.com" && parts.length >= 3 && parts[0].startsWith("@") && parts[1] === "video") {
    const id = parts[2];
    if (TT_ID.test(id)) {
      return { provider: "tiktok", id, embedSrc: `https://www.tiktok.com/player/v1/${id}` };
    }
  }
  return null;
}
