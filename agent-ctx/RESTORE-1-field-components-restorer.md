# RESTORE-1 — field-components-restorer

Restored the three component files lost in the sandbox reset.

## Files written
- `src/components/field/github-sheet.tsx` — GitHub webhook integration Sheet (webhook URL/secret, repo→project mappings, simulate push, setup instructions).
- `src/components/field/export-sheet.tsx` — Markdown export Sheet (date-range presets, generate, download/copy/copy-link, preview pane).
- `src/components/field/heatmap.tsx` — 365-day GitHub-style activity heatmap (color-mix intensity levels, month labels, legend, framer-motion staggered entrance, skeleton).

## Approach
- The referenced `worklog.md` did not exist, so I inferred the design system from sibling components (`projects-sheet`, `report-sheet`, `stats-rail`, `masthead`, `app-shell`), `lib/types.ts`, `lib/utils.ts`, `hooks/use-toast.ts`, `ui/sheet.tsx`, `ui/select.tsx`, and `globals.css`.
- Reused the existing `ProjectSelect` component for the GitHub repo→project dropdown to stay consistent with the rest of the app.
- All three are `"use client"`, named exports matching `app-shell.tsx` imports, and follow the warm editorial style (serif headings, mono labels, clay/primary accents, `border-border`, `bg-card/50` panels, `scroll-area-fancy`).

## Verification
- `bun run lint` → 0 errors, 0 warnings.
- `dev.log`: prior `Module not found` 500s on `/` are gone; now `✓ Compiled` + `GET / 200`.

## Out of scope (flagged in worklog)
- The backing API routes (`/api/github/config`, `/api/github/simulate`, `/api/export`, `/api/heatmap`, `/api/webhooks/github`) are not implemented in this task. Components degrade gracefully via toasts/empty states; a follow-up backend task should add them.
- `Section` panel helper is duplicated between `github-sheet` and `report-sheet`; could be extracted into a shared primitive.
