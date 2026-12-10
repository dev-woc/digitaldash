# digitaldash

A feed site to publish coding content (codevids "Digital Heist" series and whatever else
Jordan's projects produce) in one browsable place. Posts are embeds (YouTube/TikTok),
links, or short markdown write-ups. No media hosting. See [docs/PRD.md](docs/PRD.md).

Stack: Next.js 16 (App Router, TypeScript, Tailwind), Neon Postgres, zod, Vitest.

## Setup

```bash
npm ci
cp .env.example .env.local   # then fill in real values
```

Environment variables (see `.env.example`):

| Var | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon connection string |
| `AGENT_API_TOKEN` | Bearer token for `POST /api/posts` (unset/empty rejects everything) |
| `ADMIN_PASSWORD` | Jordan's admin password |
| `ADMIN_SESSION_SECRET` | HMAC secret for the admin session cookie (32+ chars) |

## Database

```bash
export DATABASE_URL=...      # or use your shell's env loading
npm run db:migrate           # applies db/migrations/*.sql in order
npm run db:seed              # inserts sample posts (YouTube, TikTok, link, write-up)
```

## Develop

```bash
npm run dev
npm run lint && npm run typecheck && npm test && npm run build
```

Feed: `/` (supports `?type=embed|link|writeup` and `?tag=<tag>`). Admin: `/admin`.

## Agent API

```bash
curl -X POST https://<host>/api/posts \
  -H "Authorization: Bearer $AGENT_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type":"link","title":"Cool repo","url":"https://github.com/example/repo","tags":["project"]}'
```

- `201` created post · `401 {"error":"unauthorized"}` · `400 {"error","issues"}`.
- `embed` posts need a YouTube (`watch?v=`, `youtu.be/`, `shorts/`) or TikTok
  (`tiktok.com/@user/video/<id>`) URL; `writeup` posts need `body` (markdown, ≤5000 chars).
- `source` defaults to `"agent"`; `"jordan"` is reserved for the admin.
