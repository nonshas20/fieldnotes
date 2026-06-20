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
