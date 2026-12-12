# WAY-173 — Placeholder taglines on /projects

## Problem

On the live site (<https://digitaldash-beta.vercel.app/projects>), 4 of the 10 project cards
show the same placeholder tagline, **"In active development."**:

- ScoreOS
- DigitalDash
- Lot Sales Manager
- Tax Liens Agent

The text is not in this repo (`git grep "In active development"` finds nothing, and there is no
projects seed; `scripts/seed.mjs` / `lib/seed-data.json` only cover posts). It lives in the
production `projects` table, which the projects agent populates through `PUT /api/projects`.
Fixing it is therefore a **data** change, not a code change.

## Rule for taglines

- A tagline is a **specific one-line description of what the project does**, ≤160 characters
  (enforced by `lib/projects.ts` and `db/migrations/002_create_projects.sql`).
- Agents must **never** send generic placeholders such as `"In active development."`, `"WIP"`,
  `"Coming soon"`, or `"TBD"`.
- If no real tagline is known, send `""`. The card hides the tagline line when it is empty.
- Status is already shown by the status badge (`building` / `live` / `paused`), so a tagline
  that only restates status is redundant.

## Follow-up for the projects agent

The real taglines are not known here; this doc does not invent them. The projects agent (or
whoever owns the project data) must supply them.

**(a) Read the current rows** to get the exact slugs and current fields for the 4 projects:

```bash
curl https://digitaldash-beta.vercel.app/api/projects
```

**(b) Send one `PUT /api/projects`** containing each of the 4 projects. `PUT` upserts the
**full row**: omitted optional fields fall back to their defaults (e.g. `repo_url`/`live_url`
→ `""`, `sort_order` → `0`). So copy `name`, `status`, `repo_url`, `live_url`, and
`sort_order` from the GET response unchanged, and replace only `tagline`. Do not send
`updated_at`; unknown keys are rejected.

```bash
curl -X PUT https://<host>/api/projects \
  -H "Authorization: Bearer $AGENT_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"projects":[
        {"slug":"<slug>","name":"<name from GET>","tagline":"<real one-line tagline>",
         "status":"<status from GET>","repo_url":"<repo_url from GET>",
         "live_url":"<live_url from GET>","sort_order":<sort_order from GET>},
        {"slug":"<slug>","name":"<name from GET>","tagline":"<real one-line tagline>",
         "status":"<status from GET>","repo_url":"<repo_url from GET>",
         "live_url":"<live_url from GET>","sort_order":<sort_order from GET>}
        // ...one entry per affected project (4 total)
      ]}'
```

(Remove the `// ...` comment line before sending; the body must be valid JSON.)

Expected response: `200 {"upserted":N,"projects":[...]}`, where `N` is the number of rows that
actually changed, and `projects` is the full list after the write. Sending an identical body
again is a no-op (`upserted: 0`). If a real tagline is not available for a project, send
`"tagline":""` instead of a placeholder.

## Scope

This data change is **out of scope for the WAY-173 code PR**. It must be done through the
projects agent's normal `PUT /api/projects` flow, not through a migration or seed in the repo.
The WAY-173 PR description should link to this doc.
