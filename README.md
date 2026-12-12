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

## Projects API

A directory of projects, shown at `/projects`. Storage is the `projects` table created by
`db/migrations/002_create_projects.sql`; the deploy step applies it with `npm run db:migrate`.

`GET /api/projects` is public and returns the projects ordered `live`, then `building`, then
`paused`, and within a status by `sort_order` then `name`.

```bash
curl https://<host>/api/projects
```

```json
[
  {
    "slug": "digitaldash",
    "name": "DigitalDash",
    "tagline": "One place for everything I ship",
    "status": "live",
    "repo_url": "https://github.com/example/digitaldash",
    "live_url": "https://digitaldash.example.com",
    "sort_order": 0,
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
]
```

`PUT /api/projects` upserts a batch and requires `Authorization: Bearer $AGENT_API_TOKEN`.
It never deletes: projects missing from the body are left alone, so send only what changed.
Unchanged rows are not rewritten, so `updated_at` stays put and repeating the same body is a
no-op (`upserted: 0`). At most 200 projects per request; duplicate slugs are rejected.

```bash
curl -X PUT https://<host>/api/projects \
  -H "Authorization: Bearer $AGENT_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"projects":[
        {"slug":"digitaldash","name":"DigitalDash","tagline":"One place for everything I ship",
         "status":"live","repo_url":"https://github.com/example/digitaldash",
         "live_url":"https://digitaldash.example.com","sort_order":0},
        {"slug":"side-quest","name":"Side Quest","status":"building",
         "repo_url":"https://github.com/example/side-quest"}
      ]}'
```

Returns `200 {"upserted":2,"projects":[...]}` with the full list after the write.

`DELETE /api/projects?slug=<slug>` removes one project and also requires the bearer token.

```bash
curl -X DELETE "https://<host>/api/projects?slug=side-quest" \
  -H "Authorization: Bearer $AGENT_API_TOKEN"
```

Field rules: `slug` is `^[a-z0-9-]+$`, ≤64 chars; `name` 1–100 chars; `tagline` ≤160 chars
(defaults to `""`); `status` is `building` | `live` | `paused`; `repo_url` must be an
`https://github.com/...` URL and `live_url` any `https://` URL (both accept `""`/omitted for
none); `sort_order` is an integer from -100000 to 100000 (default `0`). Unknown keys are
rejected.

Taglines: make each one a specific one-liner about what the project does. Never use
placeholders like "In active development." (status is already shown by the badge). If no
real tagline is known, send `""`, which hides the line on the card. See
[docs/WAY-173-taglines.md](docs/WAY-173-taglines.md).

Status codes: `200` ok · `400 {"error":"invalid payload"|"invalid slug"|"invalid JSON","issues":[...]}`
· `401 {"error":"unauthorized"}` · `404 {"error":"not found"}`.
