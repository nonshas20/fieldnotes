/**
 * Real-time, client-side search over Field Notes entries.
 *
 * The search is multi-token AND: every whitespace-separated token in the
 * query must find a hit somewhere on the entry (title, note, category,
 * project name, date, or attached links) for the entry to be included.
 * Category aliases let users type natural words — "bug" matches the `fixed`
 * category, "meeting" matches `met`, and so on.
 *
 * The helpers here are pure and dependency-light so they can be called on
 * every keystroke from the search bar without thrashing React.
 */

import {
  CATEGORY_MAP,
  linkLabel,
  parseLinks,
  prettyDateLabel,
  type Category,
  type Entry,
  type Project,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** An Entry with its project name resolved (or null when untagged). */
export interface SearchableEntry extends Entry {
  projectName: string | null;
}

/** A search hit: the entry plus the lowercased tokens that matched it. */
export interface SearchMatch {
  entry: SearchableEntry;
  matched: string[];
}

// ---------------------------------------------------------------------------
// Category aliases
// ---------------------------------------------------------------------------

/**
 * Maps each category to the list of words a user might type to find it. The
 * category's own id and label are always searchable too — these are the
 * *additional* natural-language synonyms that make search feel forgiving.
 */
export const CATEGORY_ALIASES: Record<Category, string[]> = {
  shipped: ["shipped", "ship", "delivered", "deployed"],
  met: ["met", "meeting", "call", "sync", "standup"],
  planned: ["planned", "plan", "planning", "spec", "roadmap"],
  reviewed: ["reviewed", "review", "pr", "feedback"],
  learned: ["learned", "learn", "research", "reading", "studied"],
  fixed: ["fixed", "fix", "bug", "incident", "patch"],
  led: ["led", "lead", "mentored", "mentoring", "decision"],
  other: ["other", "admin", "misc"],
};

// ---------------------------------------------------------------------------
// withProjectNames
// ---------------------------------------------------------------------------

/**
 * Attach a resolved `projectName` to each entry by looking up its
 * `projectId` in the supplied projects list. Returns a new array — the
 * input entries are not mutated.
 */
export function withProjectNames(
  entries: Entry[],
  projects: Project[]
): SearchableEntry[] {
  const byId = new Map(projects.map((p) => [p.id, p]));
  return entries.map((e) => {
    const project = e.projectId ? byId.get(e.projectId) : undefined;
    return { ...e, projectName: project ? project.name : null };
  });
}

// ---------------------------------------------------------------------------
// searchEntries
// ---------------------------------------------------------------------------

/**
 * Filter `entries` by a free-text `query`. Multi-token AND search: every
 * token must match somewhere on the entry. Returns the full list (each with
 * an empty `matched` array) when the query is empty.
 *
 * Matched fields per entry: title, note, category (id, label, and aliases),
 * project name, date (raw `YYYY-MM-DD` and the pretty label), and any
 * attached link URLs / labels.
 */
export function searchEntries(
  entries: SearchableEntry[],
  query: string
): SearchMatch[] {
  const tokens = parseTokens(query);
  if (tokens.length === 0) {
    return entries.map((entry) => ({ entry, matched: [] }));
  }

  const results: SearchMatch[] = [];
  for (const entry of entries) {
    const fields = entrySearchFields(entry);
    const matched: string[] = [];
    let allMatched = true;
    for (const token of tokens) {
      const hit = fields.some((f) => f.includes(token));
      if (hit) {
        matched.push(token);
      } else {
        allMatched = false;
        break;
      }
    }
    if (allMatched) {
      results.push({ entry, matched });
    }
  }
  return results;
}

/**
 * Build the lowercased haystack of searchable strings for a single entry.
 * The `links` field rides along on the runtime row from `/api/entries` (the
 * Prisma column is a JSON string) even though the `Entry` interface doesn't
 * surface it — we read it defensively here.
 */
function entrySearchFields(entry: SearchableEntry): string[] {
  const fields: string[] = [];

  // title
  fields.push(entry.title.toLowerCase());

  // note
  if (entry.note) fields.push(entry.note.toLowerCase());

  // category — id, label, and aliases
  fields.push(entry.category.toLowerCase());
  const catMeta = CATEGORY_MAP[entry.category];
  if (catMeta) fields.push(catMeta.label.toLowerCase());
  const aliases = CATEGORY_ALIASES[entry.category] ?? [];
  for (const a of aliases) fields.push(a.toLowerCase());

  // project name
  if (entry.projectName) fields.push(entry.projectName.toLowerCase());

  // date — raw key + human label (e.g. "Today", "Wednesday, January 15")
  fields.push(entry.date.toLowerCase());
  fields.push(prettyDateLabel(entry.date).toLowerCase());

  // links
  const rawLinks = (entry as Entry & { links?: string }).links;
  if (typeof rawLinks === "string" && rawLinks.length > 0) {
    for (const url of parseLinks(rawLinks)) {
      fields.push(url.toLowerCase());
      fields.push(linkLabel(url).toLowerCase());
    }
  }

  return fields;
}

/** Lowercase, dedupe, and drop empty tokens from a raw query string. */
function parseTokens(query: string): string[] {
  return Array.from(
    new Set(
      query
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 0)
    )
  );
}

// ---------------------------------------------------------------------------
// highlightMatch
// ---------------------------------------------------------------------------

/**
 * Split `text` into alternating matched / unmatched runs against the
 * supplied query. Useful for rendering highlighted search snippets.
 *
 * - Multi-token queries highlight every (non-overlapping, longest-first)
 *   token occurrence.
 * - An empty query (or empty text) returns a single unmatched run with the
 *   whole text, so callers can render the parts unconditionally.
 */
export function highlightMatch(
  text: string,
  query: string
): { text: string; isMatch: boolean }[] {
  const tokens = parseTokens(query);
  if (tokens.length === 0 || !text) {
    return [{ text, isMatch: false }];
  }

  const parts: { text: string; isMatch: boolean }[] = [];
  let buffer = "";
  let bufferIsMatch = false;
  const flush = () => {
    if (buffer) {
      parts.push({ text: buffer, isMatch: bufferIsMatch });
      buffer = "";
    }
  };

  let i = 0;
  while (i < text.length) {
    // Find the longest token that matches at position i (case-insensitive).
    let matchedLen = 0;
    const lowerRest = text.slice(i).toLowerCase();
    for (const tok of tokens) {
      if (tok.length > matchedLen && lowerRest.startsWith(tok)) {
        matchedLen = tok.length;
      }
    }
    if (matchedLen > 0) {
      flush();
      parts.push({ text: text.slice(i, i + matchedLen), isMatch: true });
      i += matchedLen;
    } else {
      if (buffer === "") bufferIsMatch = false;
      buffer += text[i];
      i += 1;
    }
  }
  flush();
  return parts;
}
