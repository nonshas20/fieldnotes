import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { parseLinks, prettyDateLabel } from "@/lib/types";

export const dynamic = "force-dynamic";

// --- helpers ----------------------------------------------------------------

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateKey(s: string): string | null {
  const m = DATE_RE.exec(s);
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number);
  const dt = new Date(y, mo - 1, d);
  if (isNaN(dt.getTime())) return null;
  return `${y}-${m[2]}-${m[3]}`;
}

function safeFilename(s: string): string {
  return s.replace(/[^0-9a-z-]/gi, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

interface ResolvedEntry {
  id: string;
  title: string;
  note: string | null;
  category: string;
  focus: number;
  projectId: string | null;
  projectName: string | null;
  links: string[];
  date: string;
  createdAt: Date;
}

function entryToMarkdown(e: ResolvedEntry): string {
  const lines: string[] = [];
  lines.push(`### ${e.title || "(untitled)"}`);
  lines.push("");

  const meta: string[] = [];
  const catLabel = e.category
    ? e.category.charAt(0).toUpperCase() + e.category.slice(1)
    : "Other";
  meta.push(`**Category:** ${catLabel}`);
  if (e.projectName) meta.push(`**Project:** ${e.projectName}`);
  meta.push(`**Focus:** ${e.focus}/5`);
  lines.push(`- ${meta.join(" · ")}`);

  if (e.note && e.note.trim()) {
    lines.push("");
    lines.push(e.note.trim());
  }

  if (e.links.length > 0) {
    lines.push("");
    for (const url of e.links) {
      // Try to pull a readable label out of the URL; fall back to the raw URL.
      let label = url;
      try {
        const u = new URL(url);
        const parts = u.pathname.split("/").filter(Boolean);
        if (parts.length > 0) label = parts[parts.length - 1];
      } catch {
        /* keep raw url */
      }
      lines.push(`- [${label}](${url})`);
    }
  }

  return lines.join("\n");
}

function buildMarkdown(
  entries: ResolvedEntry[],
  from: string,
  to: string,
  authorName: string
): string {
  const out: string[] = [];
  out.push(`# Field Notes — ${prettyDateLabel(from)} → ${prettyDateLabel(to)}`);
  out.push("");
  const entryWord = entries.length === 1 ? "entry" : "entries";
  out.push(`*${entries.length} ${entryWord} · ${authorName}*`);
  out.push("");
  out.push("---");
  out.push("");

  if (entries.length === 0) {
    out.push("_Nothing logged in this range._");
    return out.join("\n");
  }

  // Group by date (entries already ordered by date asc, createdAt asc).
  let currentDate = "";
  for (const e of entries) {
    if (e.date !== currentDate) {
      currentDate = e.date;
      out.push(`## ${prettyDateLabel(e.date)}`);
      out.push("");
    }
    out.push(entryToMarkdown(e));
    out.push("");
    out.push("---");
    out.push("");
  }

  return out.join("\n").trimEnd() + "\n";
}

// --- route handler ----------------------------------------------------------

// GET /api/export?from=YYYY-MM-DD&to=YYYY-MM-DD&format=markdown|json
export async function GET(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const sp = req.nextUrl.searchParams;
  const fromRaw = sp.get("from") ?? "";
  const toRaw = sp.get("to") ?? "";
  const from = parseDateKey(fromRaw);
  const to = parseDateKey(toRaw);

  if (!from || !to) {
    return NextResponse.json(
      { error: "Provide 'from' and 'to' as YYYY-MM-DD." },
      { status: 400 }
    );
  }
  if (from > to) {
    return NextResponse.json(
      { error: "'from' must be on or before 'to'." },
      { status: 400 }
    );
  }

  const format = (sp.get("format") ?? "markdown").toLowerCase();

  const rows = await db.entry.findMany({
    where: { date: { gte: from, lte: to } },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  // Resolve project names in one pass.
  const projectIds = Array.from(
    new Set(rows.map((r) => r.projectId).filter(Boolean) as string[])
  );
  const projects = projectIds.length
    ? await db.project.findMany({ where: { id: { in: projectIds } } })
    : [];
  const projectName = new Map(projects.map((p) => [p.id, p.name]));

  const entries: ResolvedEntry[] = rows.map((r) => ({
    id: r.id,
    title: r.title,
    note: r.note,
    category: r.category,
    focus: r.focus,
    projectId: r.projectId,
    projectName: r.projectId ? (projectName.get(r.projectId) ?? null) : null,
    links: parseLinks(r.links),
    date: r.date,
    createdAt: r.createdAt,
  }));

  if (format === "json") {
    return NextResponse.json({ entries, from, to });
  }

  // format === "markdown" (default)
  const markdown = buildMarkdown(entries, from, to, user.name);
  const filename =
    from === to
      ? `field-notes-${safeFilename(from)}.md`
      : `field-notes-${safeFilename(from)}-to-${safeFilename(to)}.md`;

  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
