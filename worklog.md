# Worklog

## RESTORE-1 — Restored 3 lost field components (2025)

**Agent:** field-components-restorer
**Task ID:** RESTORE-1
**Scope:** Recreate three component files lost in a sandbox reset, all under `src/components/field/`.

### Context discovered
- The worklog referenced by the task did not exist; reconstructed the project's design system by reading sibling components (`projects-sheet.tsx`, `report-sheet.tsx`, `stats-rail.tsx`, `masthead.tsx`, `app-shell.tsx`), `src/lib/types.ts`, `src/lib/utils.ts`, `src/hooks/use-toast.ts`, `src/components/ui/sheet.tsx`, `src/components/ui/select.tsx`, and `src/app/globals.css`.
- Warm editorial design tokens: `font-serif` headings, `font-mono text-[10px] uppercase tracking-[0.2em]` labels, `rounded-xl border border-border bg-card/50 p-4` panels, clay/`primary` accent buttons, `scroll-area-fancy` scrollbar.
- `app-shell.tsx` imports `GithubSheet`, `ExportSheet`, `Heatmap` (named exports). `GithubSheet`/`ExportSheet` take `{ open, onOpenChange }`; `Heatmap` takes no props.
- `dev.log` showed `Module not found` errors for all three paths, confirming the 500 on `/`.

### Files created
1. **`src/components/field/github-sheet.tsx`** — `"use client"` Sheet (side right, `px-5 pb-8 sm:max-w-md sm:px-6`).
   - Loads config via `GET /api/github/config` on open (`useEffect` keyed on `open`).
   - Webhook URL block: `${window.location.origin}/api/webhooks/github` + copy button (Check/Copy toggle).
   - Webhook secret block: "Generate secret" button → `POST /api/github/config { generateSecret: true }`; once present shows masked secret (`•••…last4`) with copy + regenerate (RefreshCw).
   - Repo→project mappings: list with `owner/repo` text + `ProjectSelect` dropdown (reuses existing component) + Trash2 remove; "Add" input + Plus button; persisted via `PUT /api/github/config { mappings }`.
   - "Simulate a push" → `POST /api/github/simulate` (Zap icon, toast on success).
   - Numbered setup instructions list.
   - Icons: `Github, Loader2, Copy, Check, RefreshCw, Zap, Plus, Trash2, Link2`. Uses `useProjects` from `@/components/providers`, `useToast`, `cn`.
   - Types: `RepoMapping { repo, projectId: string|null, autoTag }`, `GithubConfig { webhookSecret, mappings, enabled }`.

2. **`src/components/field/export-sheet.tsx`** — `"use client"` Sheet (side right, `px-5 pb-8 sm:max-w-lg sm:px-6`).
   - Date-range panel with presets (Today / 7 days / 30 days / Custom) + From/To `<input type="date">` (switches to "custom" on manual edit).
   - "Generate Markdown" → `GET /api/export?from=X&to=Y&format=markdown` (Loader2 while pending, framer-motion `AnimatePresence` state transitions).
   - Result section: entry count, "Download .md" (Blob + `<a>` download, filename `field-notes-{from}-to-{to}.md`), "Copy" (markdown), "Copy link" (`window.location.origin` + query).
   - Preview pane: first 2000 chars in a scrollable `<pre>` with custom scrollbar.
   - Empty state when `count === 0`; idle state before first generation.
   - Icons: `Download, Copy, Check, Loader2, FileText, Link as LinkIcon` (+ `CalendarRange`). Uses `useToast`, `toDateKey` from `@/lib/types`, `cn`.

3. **`src/components/field/heatmap.tsx`** — `"use client"` 365-day contribution graph.
   - Fetches `GET /api/heatmap` on mount → `{ days: [{date,count}], total, activeDays, maxCount }`.
   - Pads start to Sunday, chunks into weeks (columns of 7, Sun–Sat).
   - Each cell 11×11px, 3px gap; 5 intensity levels via `color-mix(in oklch, var(--color-primary) X%, var(--color-muted))` (9/32/56/80/100%) — tints toward clay in both themes.
   - Month-labels row above the grid (label only on first week of a new month).
   - "Less → More" legend (5 squares) below.
   - Header: `Activity` (serif) + `{activeDays} active days · {total} entries` (mono).
   - Today's cell has `ring-1 ring-foreground/50 ring-offset-card`.
   - Staggered entrance via framer-motion (`scale 0→1`, per-cell delay capped at 0.6s).
   - `overflow-x-auto` wrapper for mobile; skeleton loading state; graceful error/empty fallback.
   - Uses `motion`, `toDateKey`, `cn`.

### Verification
- `bun run lint` → clean (0 errors, 0 warnings).
- `dev.log` after restore: `✓ Compiled` and `GET / 200` (the prior `Module not found` 500s are resolved).
- Note: the backing API routes (`/api/github/config`, `/api/github/simulate`, `/api/export`, `/api/heatmap`, `/api/webhooks/github`) are out of scope for this task; the components degrade gracefully (toasts / empty states) if those endpoints are absent. They should be implemented by a follow-up backend task.

### Follow-ups suggested
- Implement the five API routes referenced above (GitHub config CRUD, simulate, export, heatmap, webhook receiver).
- Consider a shared `<FieldPanel>` / `<FieldSection>` primitive — the `Section` helper is now duplicated across `github-sheet` and `report-sheet`.

## RESTORE-2 — Restored 5 lost API routes + supporting lib (2025)

**Agent:** api-routes-restorer
**Task ID:** RESTORE-2
**Scope:** Recreate the five backend route files lost in the sandbox reset, plus the two shared helpers they depend on (`src/lib/github.ts`, `parseLinks` in `src/lib/types.ts`).

### Context discovered
- Read `worklog.md` (RESTORE-1) and `/home/z/my-project/agent-ctx/RESTORE-1-field-components-restorer.md` to understand what the frontend components expect.
- Cross-referenced the Prisma schema (`prisma/schema.prisma`): `GithubConfig` (single row, `id="default"`, `repoMappings` as JSON string), `EntrySource` (dedup by commit SHA), `Entry.links` (JSON string array of URLs).
- `dev.log` showed `GET /api/heatmap 404` — confirming the routes were missing.
- `src/lib/github.ts` did **not** exist (lost in the same reset) — had to recreate it so the three GitHub routes could import the shared helpers.
- `parseLinks` was referenced by the export spec but absent from `src/lib/types.ts` — added it there (the canonical home for entry-shape helpers, alongside `toDateKey` / `prettyDateLabel`).
- Mirrored existing route patterns from `src/app/api/entries/route.ts` and `src/app/api/report/route.ts` for auth checks, date-key validation (`/^(\d{4})-(\d{2})-(\d{2})$/`), and project-name resolution.

### Files created

1. **`src/lib/github.ts`** (new — required dependency)
   - `RepoMapping`, `GithubConfig`, `ParsedPushEvent`, `ProcessResult` types.
   - `getGithubConfig()` — reads the `id="default"` row, parses `repoMappings` JSON defensively.
   - `saveGithubConfig(patch)` — `db.githubConfig.upsert` with partial merges; returns the full config.
   - `generateWebhookSecret()` — `crypto.getRandomValues(new Uint8Array(32))` → 64-char hex (edge-safe Web Crypto, matching `lib/auth.ts` style).
   - `verifyGithubSignature(body, signature, secret)` — HMAC-SHA256 via Web Crypto, constant-time-ish compare, handles `sha256=` prefix.
   - `signGithubBody(body, secret)` — used by the simulator self-test (signs then verifies to prove the crypto path works end-to-end).
   - `parsePushEvent(payload)` — tolerant parser → `{ repo, branch, commits: [{id, message, fullMessage, url, author}] }`; never throws.
   - `processPushEvent(parsed, config)` — maps repo→projectId via config, dedupes by commit SHA through `EntrySource`, creates `Entry` rows (category `shipped`, focus 3, links = `[commitUrl]`), returns `{ created, skipped, entryId }`.
   - `buildSimulatedPushPayload()` — returns `{ body, parsed }` for a realistic push to `field-notes/demo`@`main` with the three default commits specified in the task.

2. **`src/lib/types.ts`** (edited — added `parseLinks`)
   - `parseLinks(raw)` — parses the `Entry.links` JSON string into `string[]`; tolerates `null`, `"[]"`, malformed JSON, and non-array payloads by returning `[]`.

3. **`src/app/api/heatmap/route.ts`** — `GET`, auth required.
   - Builds a 365-slot `{date, count}` array (oldest→newest, anchored on local today), indexes by date key, queries `db.entry.findMany({ where: { date: { gte: startDate } } })` selecting only `date`, folds counts into the array.
   - Returns `{ days, total, activeDays, maxCount }`.

4. **`src/app/api/export/route.ts`** — `GET`, auth required, `?from&to&format=markdown|json`.
   - Validates both keys as `YYYY-MM-DD` and `from <= to`.
   - Queries entries in range (ordered `date asc, createdAt asc`), resolves project names in one batch.
   - `format=json` → `{ entries, from, to }`.
   - `format=markdown` (default) → raw markdown string with `content-type: text/markdown; charset=utf-8`, `content-disposition: attachment; filename="field-notes-{from}-to-{to}.md"`, `cache-control: no-store`. Markdown structure: `# Field Notes — {prettyDateLabel(from)} → {prettyDateLabel(to)}` header, `*N entries · {author}*` line, `---` separators, `## {prettyDateLabel(date)}` per day, `### {title}` per entry with `**Category:** / **Project:** / **Focus:**` meta line, note, and `- [label](url)` markdown links (label derived from the URL path).

5. **`src/app/api/github/config/route.ts`** — `GET`/`PUT`/`POST`, all auth required.
   - `GET` → `getGithubConfig()` → `{ webhookSecret, mappings, enabled }`.
   - `PUT` → validates `{ webhookSecret?, mappings?, enabled? }`, normalizes mappings (drops empty repos, coerces `autoTag`), `saveGithubConfig(patch)`, returns the full updated config.
   - `POST` → `generateWebhookSecret()` + `saveGithubConfig({ webhookSecret })`, returns `{ webhookSecret }`. Body is optional (frontend sends `{ generateSecret: true }`); drained but ignored.

6. **`src/app/api/github/simulate/route.ts`** — `POST`, auth required.
   - `buildSimulatedPushPayload()` → if a secret is configured, `signGithubBody` then `verifyGithubSignature` as a self-test (500 on failure); `parsePushEvent(JSON.parse(body))` to exercise the full pipeline; `processPushEvent` creates entries.
   - Returns `{ ok, simulated, repo, branch, commits, commitMessages, created, skipped, entryId }`.

7. **`src/app/api/webhooks/github/route.ts`** — `POST`, **no auth** (called by GitHub).
   - Reads `x-hub-signature-256`, `x-github-event`, `x-github-delivery` headers; reads raw body via `req.text()` (signature is over the exact bytes).
   - `verifyGithubSignature` — 401 on failure (covers missing secret, missing signature, bad signature).
   - Non-`push` events → `{ ok, message: "Ignored event type", event }`.
   - `parsePushEvent` + `processPushEvent` → `{ ok, repo, branch, commits, created, skipped }`.

### Verification
- `bun run lint` → clean (0 errors, 0 warnings).
- Smoke-tested all five endpoints via curl (no session cookie):
  - `GET /api/heatmap` → 401 ✓
  - `GET /api/export?from=2025-01-01&to=2025-01-31&format=json` → 401 ✓
  - `GET /api/github/config` → 401 ✓
  - `POST /api/github/simulate` → 401 ✓
  - `POST /api/webhooks/github` → 401 (no secret configured → signature verification fails, as designed) ✓
- `dev.log` shows all routes compiling and responding (no `Module not found`, no 500s); prisma log confirms `GithubConfig` query ran.

### Notes / known follow-ups
- **Export markdown vs. JSON frontend contract:** the spec calls for `format=markdown` to return raw markdown with `text/markdown` + `content-disposition: attachment` (useful for the "Copy link" shareable-download UX in `export-sheet.tsx`). However, `export-sheet.tsx` (built speculatively in RESTORE-1) does `res.json()` and expects `{ markdown, count }`. As implemented per spec, the "Generate Markdown" button will surface "Export failed" because `res.json()` throws on a `text/markdown` body. Two clean fixes for a follow-up: (a) change the frontend to use `res.text()` + a separate `/api/export?format=json` call for the count, or (b) have the backend return JSON `{ markdown, count }` when `Accept: application/json` and raw markdown otherwise. The "Copy link" feature (direct browser download) works correctly with the current raw-markdown response.
- **`POST /api/github/config` return shape:** spec says return `{ webhookSecret }`; `github-sheet.tsx` casts the response to a full `GithubConfig` and calls `setConfig(data)`. The secret-generation toast still fires, but `config.mappings`/`enabled` will be `undefined` until the next GET — the sheet's mappings list would crash on `.length`. A follow-up could either return the full config from POST or have the sheet re-GET after generating.
- `signGithubBody` was added to `src/lib/github.ts` (not in the spec's function list) because the simulate route needs to sign the payload before verifying it — inlining the HMAC logic in the route would duplicate `verifyGithubSignature`'s crypto. Kept symmetric with `verifyGithubSignature` in the same module.
- No `db:push` was needed — the `GithubConfig` and `EntrySource` tables already exist (the webhook route's `getGithubConfig` query ran without error against the live SQLite DB).

