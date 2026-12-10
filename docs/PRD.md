# DigitalDash — PRD (v0.1)

## Purpose
One place to publish Jordan's coding content: codevids (including the "Digital Heist"
series) and other projects, as a single browsable feed.

## Decisions (WAY-32 / WAY-33 / WAY-34, 2026-12-10)
- **Stack:** Next.js (App Router) on Vercel, Postgres on Neon.
- **Content model:** posts are one of `embed` (YouTube / TikTok), `link`, or `writeup`
  (short markdown). **No media hosting, no uploads.**
- **Read access:** public.
- **Admin:** Jordan only, authenticated with an env-configured credential
  (`ADMIN_PASSWORD`, HMAC-signed session cookie). No signup.
- **Agents:** post through a bearer-token API (`POST /api/posts`, `AGENT_API_TOKEN`).
  Agent posts are never attributed to `jordan`.

## v0.1 scope
- `posts` table + migration, seed fixtures.
- Public feed (`/`), newest first, filter by `?type=` and `?tag=`.
- Embed rendering: YouTube (`youtube-nocookie.com/embed/<id>`), TikTok
  (`tiktok.com/player/v1/<id>`); link cards; markdown write-ups (no raw HTML).
- Admin: login/logout, list, create, edit, delete.
- Agent API: authenticated `POST /api/posts`, public `GET /api/posts`.
- Vitest tests (API auth/validation, embed parsing, feed rendering, admin session).

## Non-goals
- Media upload or hosting; file inputs.
- Multi-user accounts, signup, roles, OAuth.
- Comments, likes, analytics, RSS, search, pagination.
- Agent edit/delete via API.

## References
- YouTube embeds: https://support.google.com/youtube/answer/171780 (do not send `no-referrer`)
- TikTok Embed Player: https://developers.tiktok.com/doc/embed-player
- Neon serverless driver: https://github.com/neondatabase/serverless
