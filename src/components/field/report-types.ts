"use client";

export interface Report {
  headline: string;
  summary: string;
  highlights: string[];
  themes: string[];
  projectNotes: { project: string; note: string }[];
  focusNote: string;
  outlook: string;
}

export interface ReportResponse {
  report: Report;
  meta: {
    from: string;
    to: string;
    entryCount: number;
    model: string;
    generatedAt: string;
  };
}

export async function fetchReport(
  from: string,
  to: string
): Promise<ReportResponse> {
  const res = await fetch("/api/report", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ from, to }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    report?: Report;
    meta?: ReportResponse["meta"];
    error?: string;
  };
  if (!res.ok || !data.report) {
    throw new Error(data.error ?? "Failed to generate report.");
  }
  return { report: data.report, meta: data.meta! };
}
