# RESTORE-3 — search-and-landing-restorer

**Task ID:** RESTORE-3
**Scope:** Recreate four lost pieces — `src/lib/search.ts`, `src/components/field/search-bar.tsx`, `src/components/field/link-chips.tsx`, and a new `GithubSection` (+ FAQ bump) in `src/components/field/landing-page.tsx`. Added a supporting `linkLabel` helper to `src/lib/types.ts`.

## What I read first
- `/home/z/my-project/worklog.md` (RESTORE-1 + RESTORE-2 notes — design system, existing component patterns, runtime shape of `Entry`).
- `/home/z/my-project/agent-ctx/RESTORE-1-field-components-restorer.md` and `RESTORE-2-api-routes-restorer.md` for additional context on component conventions.
- `src/lib/types.ts` — `Entry` interface (no `links` field), `parseLinks`, `prettyDateLabel`, `CATEGORY_MAP`, `Project`.
- `src/components/field/landing-page.tsx` — 968-line file; confirmed `EASE`, `SectionLabel`, `AppMockup` usage and that FAQ was section 06.
- `src/components/field/landing-primitives.tsx` — `SectionLabel` signature `{ index, children, className }`.
- `src/components/field/entry-card.tsx` and `composer.tsx` — confirmed existing chip / button / panel styling conventions (clay accent, mono labels, `rounded-full` chips).
- `src/components/field/app-shell.tsx` — found the existing `input[aria-label="Search entries"]` mobile-tab focus selector (line 144) → search-bar input uses that aria-label for forward compatibility.
- `src/app/api/entries/route.ts` and `prisma/schema.prisma` — confirmed the runtime `Entry` row carries `links: string` (JSON), even though the TS type doesn't surface it.
- `src/app/api/export/route.ts` — mirrored its "last URL path segment as label" logic in the new `linkLabel()` helper so chips and exports agree.
- `src/app/globals.css` — confirmed `--cat-shipped`, `--proj-brick` (and the rest of the earth-tone palette) are available as CSS vars.

## Files written / edited

### 1. `src/lib/types.ts` (edited — added `linkLabel`)
- Pure string helper. Returns the last non-empty URL path segment (URI-decoded), falls back to hostname, then to the raw input. Same shape as the inline logic in `/api/export`.

### 2. `src/lib/search.ts` (new)
Exports:
- `SearchableEntry extends Entry { projectName: string | null }`
- `SearchMatch = { entry: SearchableEntry; matched: string[] }`
- `CATEGORY_ALIASES: Record<Category, string[]>` — exact spec table.
- `withProjectNames(entries, projects)` — O(n+m) lookup, returns new array (preserves runtime `links` field via spread).
- `searchEntries(entries, query)` — multi-token AND. Empty query → all entries with `matched: []`. Per-entry haystack: title, note, category id+label+aliases, project name, raw date, `prettyDateLabel(date)`, link URLs + `linkLabel(url)` (parsed defensively via `(entry as Entry & { links?: string }).links` since the TS type omits it but the runtime row carries it).
- `highlightMatch(text, query)` — alternating `{text, isMatch}` runs. Multi-token, longest-match-first, case-insensitive. Empty query/text → single unmatched run.

### 3. `src/components/field/search-bar.tsx` (new, `"use client"`)
- Props: `{ value, onChange, resultCount?, className? }`.
- Glass container: `rounded-xl border border-border bg-card/60 backdrop-blur-sm focus-within:border-primary/40`.
- `Search` icon (turns primary on text), input with `aria-label="Search entries"`.
- Right-side state machine: empty → `<kbd>⌘F</kbd>`; typing → result count (`"1 match"`/`"N matches"`, `aria-live="polite"`, hidden on `<sm`) + `X` clear button (re-focuses input).
- Global `⌘F`/`Ctrl+F` listener focuses + selects; suppresses browser find-in-page; passes through `⌘Shift+F`/`⌘Alt+F`.

### 4. `src/components/field/link-chips.tsx` (new, `"use client"`)
- `LinkChips({ links, onRemove, editable, className })` — chip styled exactly per spec (`inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/40 py-0.5 pl-2 pr-1.5 font-mono text-[10px] max-w-[200px]`), `Link` icon, `linkLabel(url)` text (truncated, `title={url}`), `target="_blank" rel="noopener noreferrer"`. Editable mode adds inline `X`.
- `LinkInput({ onAdd, className })` — pill input + `Plus` button. Auto-prefixes `https://`, validates via `new URL()`, silently ignores malformed input (keeps text for fixing), Enter or click submits.

### 5. `src/components/field/landing-page.tsx` (edited — additions only)
- Imported `Github, GitCommit, Zap` from `lucide-react`.
- Inserted `<GithubSection onGetStarted={onGetStarted} />` between `<AISection />` and `<FAQ />`.
- Added `GithubSection` function:
  - Full section `border-y border-border/40 bg-card/20 py-24 sm:py-32`.
  - `SectionLabel index="06"` "GitHub integration", serif headline "Your commits, **logged automatically.**" (last clause `text-primary`).
  - Left column: git push card (Github icon, `git push origin main`, three `GitCommit`-icon rows for the example commits) → vertical-line + Zap-circle connector → Field Notes entry card with `var(--cat-shipped)` left rail, `intranet-app` project badge (brick dot), commit messages as the note, "Auto-logged from GitHub · just now" footer.
  - Right column: three numbered steps (`01 Connect your repo`, `02 Push as usual`, `03 It logs itself`) on a vertical connecting line; four-row feature checklist (HMAC signature verification / Repo → project auto-tagging / Dedup by delivery ID / Works with any GitHub repo); "Connect your repo" CTA button calling `onGetStarted`.
  - All blocks `whileInView` reveals on `EASE = [0.22, 1, 0.36, 1]`.
- Bumped FAQ `SectionLabel` index `"06"` → `"07"`.
- Added a new FAQ entry: "How does the GitHub integration work?" (webhook URL + secret, HMAC-SHA256 verification, per-commit Shipped entries with project tagging + commit links, delivery-ID dedup).
- No existing sections were modified beyond the FAQ label number; the rest of the page is unchanged.

## Verification
- `bun run lint` → clean (0 errors, 0 warnings) on both runs.
- `dev.log` shows `✓ Compiled` after each edit with no Module-not-found / 500 errors; `GET /` returns 200; `/api/entries?days=60` returns 200 with the `links` column selected (confirming the runtime shape `searchEntries` relies on).

## Follow-ups suggested
- Wire `<SearchBar>` into `app-shell.tsx` (the `aria-label="Search entries"` already matches the mobile-tab focus selector). Add a `searchQuery` state, render the bar above the entry list, run `filteredEntries` through `withProjectNames` + `searchEntries`.
- Wire `<LinkChips>` / `<LinkInput>` into the composer and entry card. Requires extending the create/update entry API + payload to accept `links: string[]` (store via `JSON.stringify`); render chips inside the entry card and inside the composer's expanded "Note" panel.
- `linkLabel` is intentionally string-only (no HTML escaping) — React text children and markdown link labels are both safe.
- `matched` in `SearchMatch` is the list of matching tokens (which under AND semantics is all tokens for any included entry). Chose tokens over field names because the type is `string[]` and it pairs naturally with `highlightMatch`.
