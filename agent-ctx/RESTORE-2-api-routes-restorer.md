# RESTORE-2 — api-routes-restorer

Recreated the five API route files lost in the sandbox reset, plus the two shared helpers they depend on.

## Files written
- `src/lib/github.ts` (new dependency) — `getGithubConfig`, `saveGithubConfig`, `generateWebhookSecret`, `verifyGithubSignature`, `signGithubBody`, `parsePushEvent`, `processPushEvent`, `buildSimulatedPushPayload`, and the `RepoMapping`/`GithubConfig`/`ParsedPushEvent`/`ProcessResult` types. All crypto uses Web Crypto (edge-safe, matches `lib/auth.ts`).
- `src/lib/types.ts` (edited) — added `parseLinks(raw)` to parse the `Entry.links` JSON string into `string[]` (tolerant of null/empty/malformed).
- `src/app/api/heatmap/route.ts` — `GET`, auth required. 365-day `{date,count}` array + `{total, activeDays, maxCount}`.
- `src/app/api/export/route.ts` — `GET`, auth required, `?from&to&format=markdown|json`. JSON for `format=json`; raw markdown with `text/markdown` + `content-disposition: attachment` for `format=markdown`.
- `src/app/api/github/config/route.ts` — `GET`/`PUT`/`POST`, all auth required. GET returns full config; PUT patches + upserts; POST generates a 32-byte hex secret and returns `{ webhookSecret }`.
- `src/app/api/github/simulate/route.ts` — `POST`, auth required. Builds the 3-commit fake push, self-tests HMAC sign+verify when a secret is configured, runs parse+process, returns the full result shape.
- `src/app/api/webhooks/github/route.ts` — `POST`, **no auth**. Reads the three `x-hub-*` headers + raw body text, verifies the HMAC signature (401 on failure), ignores non-push events, otherwise parses + processes and returns `{ok, repo, branch, commits, created, skipped}`.

## Approach
- Read RESTORE-1's worklog + agent-ctx note first — confirmed the frontend components were built speculatively and the backend was explicitly out of scope for that task.
- Cross-referenced `prisma/schema.prisma` to confirm `GithubConfig` (single row, `repoMappings` JSON), `EntrySource` (dedup by commit SHA), and `Entry.links` (JSON URL array) shapes.
- Mirrored existing route conventions from `api/entries/route.ts` and `api/report/route.ts`: `export const dynamic = "force-dynamic"`, `getSession()` 401 guard, `YYYY-MM-DD` regex validation, batch project-name resolution.
- Discovered `src/lib/github.ts` was also lost (the three GitHub routes import from it) — recreated it as the single home for all webhook crypto + payload parsing + commit→entry processing. Added `signGithubBody` alongside `verifyGithubSignature` so the simulate route can self-test the HMAC path without duplicating crypto in the route handler.
- `parseLinks` was referenced by the export spec but missing from `types.ts` — added it there next to `toDateKey` / `prettyDateLabel` (the canonical home for entry-shape helpers).

## Verification
- `bun run lint` → 0 errors, 0 warnings.
- Smoke-tested all five endpoints with curl (no session cookie):
  - `GET /api/heatmap` → 401 ✓
  - `GET /api/export?from=2025-01-01&to=2025-01-31&format=json` → 401 ✓
  - `GET /api/github/config` → 401 ✓
  - `POST /api/github/simulate` → 401 ✓
  - `POST /api/webhooks/github` → 401 (no secret configured → signature verification fails, as designed) ✓
- `dev.log` shows all five routes compiling and responding cleanly (no `Module not found`, no 500s). Prisma log confirms the `GithubConfig` query executed without error (tables already exist — no `db:push` needed).

## Known follow-ups (flagged in worklog)
- `export-sheet.tsx` (RESTORE-1) does `res.json()` expecting `{ markdown, count }`, but the spec'd `format=markdown` response is raw `text/markdown`. The "Generate Markdown" button will surface "Export failed" until the frontend is adjusted to `res.text()` (or the backend gains a JSON envelope mode). The "Copy link" shareable-download UX works correctly with the current raw-markdown response.
- `github-sheet.tsx` casts the `POST /api/github/config` response to a full `GithubConfig`, but the spec returns only `{ webhookSecret }`. The sheet should re-GET after generating, or POST should return the full config.
- `signGithubBody` was added to `src/lib/github.ts` (not in the spec's function list) — needed by the simulate route's sign+verify self-test; kept symmetric with `verifyGithubSignature`.
