import { z } from "zod";

// ---------------------------------------------------------------------------
// OpenRouter (OpenAI-compatible) client — SERVER ONLY.
// Never import this from a client component. The API key stays in the env.
// ---------------------------------------------------------------------------

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const MODEL = process.env.AI_MODEL ?? "nex-agi/nex-n2-pro:free";
const API_KEY = process.env.OPENROUTER_API_KEY ?? "";

// Structured report schema. The model is asked to return JSON matching this.
export const ReportSchema = z.object({
  headline: z
    .string()
    .describe("A short editorial headline (6-12 words) capturing the week's arc."),
  summary: z
    .string()
    .describe("2-3 sentence overview of what was accomplished and the overall shape of the period."),
  highlights: z
    .array(z.string())
    .min(1)
    .max(6)
    .describe("The 3-6 most notable accomplishments, each a single concise sentence."),
  themes: z
    .array(z.string())
    .min(1)
    .max(4)
    .describe("1-4 recurring themes or through-lines across the period, each 2-6 words."),
  projectNotes: z
    .array(
      z.object({
        project: z.string().describe("Project name, or 'General' if untagged."),
        note: z.string().describe("One sentence on what happened on that project."),
      })
    )
    .describe("Per-project notes. Omit projects with no activity."),
  focusNote: z
    .string()
    .describe("One sentence on focus/energy patterns observed (uses the focus levels)."),
  outlook: z
    .string()
    .describe("One sentence on what to carry forward or watch for next."),
});

export type Report = z.infer<typeof ReportSchema>;

export interface ReportEntry {
  date: string; // YYYY-MM-DD
  title: string;
  note: string | null;
  category: string;
  focus: number; // 1..5
  projectName: string | null;
}

const FOCUS_WORD = (n: number) =>
  ["", "drained", "low", "steady", "sharp", "in flow"][n] ?? "steady";

function buildPrompt(entries: ReportEntry[], rangeLabel: string) {
  const lines = entries.map((e, i) => {
    const parts = [
      `${i + 1}. [${e.date}]`,
      `(${e.category}`,
      e.projectName ? `, ${e.projectName}` : "",
      `, focus: ${e.focus}/${FOCUS_WORD(e.focus)})`,
      ` ${e.title}`,
    ];
    const base = parts.join("");
    return e.note ? `${base} — ${e.note}` : base;
  });

  const system = `You are the editor of a personal work dispatch called "Field Notes".
You write considered, warm, editorial summaries of a person's logged work accomplishments.

Style guide:
- Write in third person, like a newsroom recap of someone's week.
- Be specific and concrete — reference actual work, not platitudes.
- Be honest: if the period was light or scattered, say so gracefully.
- Never use buzzwords like "synergy", "leverage", "circle back".
- Keep sentences tight and human.

CRITICAL OUTPUT RULES:
- Do NOT think out loud. Do NOT write any reasoning, notes, or explanation.
- Your VERY FIRST character must be "{". Your VERY LAST character must be "}".
- Output ONLY the JSON object below — nothing else, no markdown fences.
- If you write anything before "{" or after "}", the response is invalid.

JSON shape (fill in real values, keep the keys):
{
  "headline": "6-12 word editorial headline",
  "summary": "2-3 sentence overview",
  "highlights": ["3-6 notable accomplishments, one sentence each"],
  "themes": ["1-4 recurring themes, 2-6 words each"],
  "projectNotes": [{ "project": "Project name or General", "note": "one sentence" }],
  "focusNote": "one sentence on focus/energy patterns",
  "outlook": "one sentence on what to carry forward"
}`;

  const user = `Work log for ${rangeLabel} (${entries.length} entr${entries.length === 1 ? "y" : "ies"}):

${lines.join("\n")}

Respond with ONLY the JSON object now. Begin with {.`;

  return { system, user };
}

/** Extracts the first JSON object from a string that may contain prose/fences. */
function extractJson(text: string): string {
  let s = text.trim();

  // Strip markdown code fences if present (```json ... ``` or ``` ... ```).
  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(s);
  if (fenced) s = fenced[1].trim();

  // If it still isn't obviously JSON, try to slice to the outermost braces.
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start >= 0 && end > start) {
    s = s.slice(start, end + 1);
  }

  // Remove trailing commas before } or ] (common LLM mistake).
  s = s.replace(/,\s*([}\]])/g, "$1");

  return s.trim();
}

export class AIError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
    this.name = "AIError";
  }
}

/**
 * Generate an editorial report from a set of work-log entries.
 * Throws AIError on failure.
 */
export async function generateReport(
  entries: ReportEntry[],
  rangeLabel: string
): Promise<Report> {
  if (!API_KEY) {
    throw new AIError("AI is not configured (missing OPENROUTER_API_KEY).");
  }
  if (entries.length === 0) {
    throw new AIError("No entries in the selected range to summarize.");
  }

  const { system, user } = buildPrompt(entries, rangeLabel);

  let res: Response;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${API_KEY}`,
        "content-type": "application/json",
        // OpenRouter recommends these for attribution/routing:
        "HTTP-Referer": "https://fieldnotes.app",
        "X-Title": "Field Notes",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        temperature: 0.6,
        // Request JSON explicitly; many models honor this.
        response_format: { type: "json_object" },
        max_tokens: 1200,
      }),
    });
  } catch (e) {
    throw new AIError(
      e instanceof Error ? `Network error: ${e.message}` : "Network error calling AI."
    );
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    let msg = `AI request failed (HTTP ${res.status})`;
    if (res.status === 401) msg = "AI auth failed — check OPENROUTER_API_KEY.";
    if (res.status === 429) msg = "AI rate limit reached. Try again shortly.";
    if (body) msg += ` — ${body.slice(0, 160)}`;
    throw new AIError(msg, res.status);
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string; reasoning?: string } }[];
    error?: { message?: string; code?: string };
  };

  // OpenRouter can return an error object even on HTTP 200 for some models.
  if (data.error) {
    throw new AIError(
      `AI error: ${data.error.message ?? data.error.code ?? "unknown"}`
    );
  }

  const choice = data.choices?.[0];
  const content = choice?.message?.content ?? choice?.message?.reasoning ?? "";
  if (!content) {
    // Log the full payload so empty-content failures are diagnosable.
    console.error("[ai] Empty content. Full response:\n", JSON.stringify(data).slice(0, 1000));
    throw new AIError("AI returned an empty response.");
  }

  const jsonStr = extractJson(content);
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    // Log the raw content server-side so failures are diagnosable.
    console.error("[ai] Failed to parse model output. Raw content:\n", content);
    throw new AIError("AI returned malformed JSON. Try regenerating.");
  }

  const result = ReportSchema.safeParse(parsed);
  if (!result.success) {
    // Best-effort: return whatever we got, coerced into the shape.
    const raw = parsed as Record<string, unknown>;
    const coerced: Report = {
      headline: String(raw.headline ?? "Dispatch summary"),
      summary: String(raw.summary ?? ""),
      highlights: Array.isArray(raw.highlights)
        ? (raw.highlights as unknown[]).map(String)
        : [],
      themes: Array.isArray(raw.themes)
        ? (raw.themes as unknown[]).map(String)
        : [],
      projectNotes: Array.isArray(raw.projectNotes)
        ? (raw.projectNotes as unknown[]).map((p) => {
            const o = p as Record<string, unknown>;
            return {
              project: String(o.project ?? "General"),
              note: String(o.note ?? ""),
            };
          })
        : [],
      focusNote: String(raw.focusNote ?? ""),
      outlook: String(raw.outlook ?? ""),
    };
    if (coerced.highlights.length === 0 && coerced.summary) {
      coerced.highlights = [coerced.summary];
    }
    return coerced;
  }
  return result.data;
}
