# Deploying Field Notes to Supabase + Cloudflare

This sandbox runs the app on Next.js + Prisma/SQLite so you can preview it
immediately. The data model, API surface, and UI are intentionally written so
that swapping to **Supabase (Postgres + Auth)** and deploying to
**Cloudflare Pages** is a small, mechanical change. Nothing in the UI moves.

---

## 1. Supabase — database

Create a new project at https://supabase.com, then run this SQL in the
SQL editor (or via a migration). It mirrors the Prisma `Entry` model exactly,
with a per-user owner column and Row Level Security.

```sql
create table public.entries (
  id          text primary key default gen_random_uuid()::text,
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 240),
  note        text check (char_length(note) <= 2000),
  category    text not null default 'shipped',
  focus       smallint not null default 3 check (focus between 1 and 5),
  date        date not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index entries_user_date_idx on public.entries (user_id, date desc, created_at desc);
create index entries_user_category_idx on public.entries (user_id, category);

-- Row Level Security: a user can only see/touch their own rows.
alter table public.entries enable row level security;

create policy "own entries: read"
  on public.entries for select
  using (auth.uid() = user_id);

create policy "own entries: insert"
  on public.entries for insert
  with check (auth.uid() = user_id);

create policy "own entries: update"
  on public.entries for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "own entries: delete"
  on public.entries for delete
  using (auth.uid() = user_id);
```

## 2. Supabase — swap the data layer

Install the client:

```bash
bun add @supabase/supabase-js
```

Add env vars (`.env.local` and in the Cloudflare dashboard):

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### AI reports (OpenRouter)

The AI dispatch summary uses OpenRouter (OpenAI-compatible). Set:

```
OPENROUTER_API_KEY=sk-or-v1-...
AI_MODEL=nex-agi/nex-n2-pro:free
```

The key is read server-side only (`src/lib/ai.ts`); it's never exposed to the
client. Any OpenRouter model works — swap `AI_MODEL` for a faster/paid one if
the free reasoning model is too slow (it can take 60-90s). The route
`/api/report` fetches entries in the given date range, builds a prompt, and
returns a structured JSON report.

Replace the body of `src/app/api/entries/route.ts` and
`src/app/api/entries/[id]/route.ts` with Supabase calls. The request/response
shapes stay identical, so the frontend is untouched. Sketch:

```ts
import { createServerClient } from "@supabase/ssr";
// inside a handler:
const supabase = createServerClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { cookies() { /* read request cookies */ } }
);
const { data: { user } } = await supabase.auth.getUser();
if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

const { data, error } = await supabase
  .from("entries")
  .select("*")
  .eq("user_id", user.id)
  .gte("date", since)
  .order("date", { ascending: false })
  .order("created_at", { ascending: false });
```

> You can keep Prisma for local dev and switch on an env flag, or drop Prisma
> entirely. Either way the `Entry` type in `src/lib/types.ts` is the contract.

## 3. Auth

Add Supabase Auth (email/password or magic link). Wrap the app in a session
provider and gate the page behind a login screen. Because RLS is on
`user_id`, the API handlers just need `getUser()` — no manual filtering.

## 4. Cloudflare — deploy

This is a Next.js 16 App Router app. Deploy with the Cloudflare Next.js
adapter:

```bash
bun add -D @opennextjs/cloudflare
```

Add `wrangler.jsonc` (or `.toml`) at the repo root:

```jsonc
{
  "main": ".open-next/worker.js",
  "name": "field-notes",
  "compatibility_date": "2024-11-01",
  "assets": { "directory": ".open-next/assets" }
}
```

Add deploy scripts to `package.json`:

```json
"scripts": {
  "build:worker": "npx @opennextjs/cloudflare",
  "deploy": "bun run build:worker && npx wrangler deploy",
  "preview": "bun run build:worker && npx wrangler dev"
}
```

Then:

```bash
npx wrangler login
bun run deploy
```

Set the Supabase env vars in the Cloudflare dashboard
(Workers & Pages → your project → Settings → Variables) and redeploy.

### Notes / gotchas

- **SQLite → Postgres**: the `date` field is a real `date` type now; the API
  already serializes to `YYYY-MM-DD`, so no client change is needed.
- **Node runtime**: Supabase calls run fine on Cloudflare's Workers runtime.
  Avoid Node-only APIs in the handlers. The current code uses only `fetch`
  and standard Web APIs, so it ports cleanly.
- **Edge caching**: the API routes use `dynamic = "force-dynamic"`, which is
  correct for per-user data — keep that.
- **Fonts**: `next/font/google` works on Cloudflare; the fonts are inlined at
  build time.

---

That's the whole migration: one SQL script, swap the data layer in two route
files, add auth, and `wrangler deploy`. The entire Field Notes UI, animations,
and stats stay exactly as you see them in the preview.
