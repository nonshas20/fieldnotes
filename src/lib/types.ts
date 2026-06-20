export type Category =
  | "shipped"
  | "met"
  | "planned"
  | "reviewed"
  | "learned"
  | "fixed"
  | "led"
  | "other";

export interface CategoryMeta {
  id: Category;
  label: string;
  /** Tailwind text color var name, e.g. "cat-shipped" */
  colorVar: string;
  /** short glyph — a single character mark, not an emoji */
  glyph: string;
  description: string;
  /** true if the color is light enough to need DARK text/icons on top */
  light?: boolean;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "shipped",
    label: "Shipped",
    colorVar: "cat-shipped",
    glyph: "◆",
    description: "Features, fixes, work delivered",
  },
  {
    id: "met",
    label: "Met",
    colorVar: "cat-met",
    glyph: "●",
    description: "Meetings, calls, syncs",
  },
  {
    id: "planned",
    label: "Planned",
    colorVar: "cat-planned",
    glyph: "△",
    description: "Planning, specs, roadmaps",
    light: true,
  },
  {
    id: "reviewed",
    label: "Reviewed",
    colorVar: "cat-reviewed",
    glyph: "◻",
    description: "PRs, designs, docs reviewed",
  },
  {
    id: "learned",
    label: "Learned",
    colorVar: "cat-learned",
    glyph: "✦",
    description: "Research, reading, ramp-up",
  },
  {
    id: "fixed",
    label: "Fixed",
    colorVar: "cat-fixed",
    glyph: "✕",
    description: "Bugs, incidents, cleanups",
    light: true,
  },
  {
    id: "led",
    label: "Led",
    colorVar: "cat-led",
    glyph: "▲",
    description: "Leadership, mentorship, decisions",
  },
  {
    id: "other",
    label: "Other",
    colorVar: "cat-other",
    glyph: "○",
    description: "Admin, misc, anything else",
    light: true,
  },
];

export const CATEGORY_MAP: Record<string, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
);

export interface Entry {
  id: string;
  title: string;
  note: string | null;
  category: Category;
  focus: number; // 1..5
  projectId: string | null;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface DayGroup {
  date: string; // YYYY-MM-DD
  label: string; // pretty label
  entries: Entry[];
}

/** Returns the local YYYY-MM-DD for a given date in a specific timezone offset-free way. */
export function toDateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Parse an entry's `links` field (a JSON-encoded string array of URLs) into a
 * clean `string[]`. Tolerates the default "[]", malformed JSON, and non-array
 * payloads by returning `[]`.
 */
export function parseLinks(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((u): u is string => typeof u === "string" && u.length > 0)
      .map((u) => u.trim())
      .filter((u) => u.length > 0);
  } catch {
    return [];
  }
}

/**
 * Derive a short, human-readable label from a URL — used by link chips and the
 * markdown export. Falls back to the raw URL when parsing fails.
 *
 * Strategy: return the last non-empty path segment (e.g. an issue/PR number,
 * a slug). If the URL has no path, fall back to the hostname. Bare URLs like
 * `https://example.com` collapse to `example.com`.
 */
export function linkLabel(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  try {
    const u = new URL(trimmed);
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length > 0) return decodeURIComponent(parts[parts.length - 1]);
    return u.hostname;
  } catch {
    return trimmed;
  }
}

export function prettyDateLabel(dateKey: string): string {
  // dateKey is YYYY-MM-DD; parse as local date to avoid TZ shift
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = toDateKey();
  const yesterday = (() => {
    const t = new Date();
    t.setDate(t.getDate() - 1);
    return toDateKey(t);
  })();
  if (dateKey === today) return "Today";
  if (dateKey === yesterday) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: y !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export type ProjectColor =
  | "pine"
  | "brick"
  | "amber"
  | "olive"
  | "stone"
  | "bronze";

export const PROJECT_COLORS: {
  id: ProjectColor;
  label: string;
  colorVar: string;
  /** true if the color is light enough to need DARK text/icons on top */
  light?: boolean;
}[] = [
  { id: "pine", label: "Pine", colorVar: "proj-pine" },
  { id: "brick", label: "Brick", colorVar: "proj-brick" },
  { id: "amber", label: "Amber", colorVar: "proj-amber", light: true },
  { id: "olive", label: "Olive", colorVar: "proj-olive" },
  { id: "stone", label: "Stone", colorVar: "proj-stone", light: true },
  { id: "bronze", label: "Bronze", colorVar: "proj-bronze" },
];

export const PROJECT_COLOR_KEYS = PROJECT_COLORS.map((c) => c.id);

export const PROJECT_COLOR_MAP: Record<
  string,
  { id: ProjectColor; label: string; colorVar: string; light?: boolean }
> = Object.fromEntries(PROJECT_COLORS.map((c) => [c.id, c]));

export interface Project {
  id: string;
  name: string;
  color: ProjectColor;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}
