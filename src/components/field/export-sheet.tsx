"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Download,
  Copy,
  Check,
  Loader2,
  FileText,
  Link as LinkIcon,
  CalendarRange,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { toDateKey } from "@/lib/types";
import { cn } from "@/lib/utils";

type Preset = "today" | "7d" | "30d" | "custom";

function presetRange(p: Preset): { from: string; to: string } {
  const to = toDateKey();
  if (p === "today") return { from: to, to };
  const days = p === "7d" ? 7 : 30;
  const from = new Date();
  from.setDate(from.getDate() - (days - 1));
  return { from: toDateKey(from), to };
}

function formatPretty(dateKey: string): string {
  const [y, m, d] = dateKey.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: y !== new Date().getFullYear() ? "numeric" : undefined,
  });
}

interface ExportResult {
  markdown: string;
  count: number;
  rangeLabel: string;
  from: string;
  to: string;
}

export function ExportSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { toast } = useToast();
  const [preset, setPreset] = React.useState<Preset>("7d");
  const [from, setFrom] = React.useState("");
  const [to, setTo] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<ExportResult | null>(null);
  const [copiedMd, setCopiedMd] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  // Initialize from/to from the preset whenever the sheet opens. We
  // intentionally only re-run on `open` so a preset tweak while the sheet is
  // open (handled by the effect below) doesn't wipe an existing result.
  React.useEffect(() => {
    if (!open) return;
    const r = presetRange(preset);
    setFrom(r.from);
    setTo(r.to);
    setResult(null);
  }, [open]);

  // When preset changes while open, refresh the range (unless custom).
  React.useEffect(() => {
    if (!open || preset === "custom") return;
    const r = presetRange(preset);
    setFrom(r.from);
    setTo(r.to);
  }, [preset, open]);

  const generate = async () => {
    if (!from || !to) {
      toast({ title: "Pick a date range first", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(
        `/api/export?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&format=markdown`
      );
      if (!res.ok) throw new Error("Failed to generate export");
      const data = (await res.json()) as { markdown: string; count: number };
      const rangeLabel =
        from === to ? formatPretty(from) : `${formatPretty(from)} → ${formatPretty(to)}`;
      setResult({ markdown: data.markdown, count: data.count, rangeLabel, from, to });
    } catch (e) {
      toast({
        title: "Export failed",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (md: string, fromKey: string, toKey: string) => {
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      fromKey === toKey
        ? `field-notes-${fromKey}.md`
        : `field-notes-${fromKey}-to-${toKey}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded" });
  };

  const copyText = async (text: string, onDone: () => void) => {
    try {
      await navigator.clipboard.writeText(text);
      onDone();
      setTimeout(onDone, 1600);
    } catch {
      toast({ title: "Couldn't copy", variant: "destructive" });
    }
  };

  const linkUrl = React.useMemo(() => {
    if (typeof window === "undefined" || !result) return "";
    return `${window.location.origin}/api/export?from=${encodeURIComponent(result.from)}&to=${encodeURIComponent(result.to)}&format=markdown`;
  }, [result]);

  const preview = React.useMemo(() => {
    if (!result) return "";
    return result.markdown.length > 2000
      ? result.markdown.slice(0, 2000) + "\n\n…"
      : result.markdown;
  }, [result]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto scroll-area-fancy px-5 pb-8 sm:max-w-lg sm:px-6"
      >
        <SheetHeader className="px-0 pt-1">
          <SheetTitle className="flex items-center gap-2 font-serif text-2xl">
            <FileText className="h-5 w-5 text-primary" />
            Export
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Bundle a stretch of your dispatch into a single Markdown file —
            perfect for archives, standups, or sharing.
          </SheetDescription>
        </SheetHeader>

        {/* range picker */}
        <div className="mt-6 rounded-xl border border-border bg-card/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <CalendarRange className="h-4 w-4 text-muted-foreground" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Date range
            </span>
          </div>

          {/* presets */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {(
              [
                { id: "today", label: "Today" },
                { id: "7d", label: "7 days" },
                { id: "30d", label: "30 days" },
                { id: "custom", label: "Custom" },
              ] as { id: Preset; label: string }[]
            ).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPreset(p.id)}
                className={cn(
                  "rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wide transition-colors",
                  preset === p.id
                    ? "border-transparent bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* from / to inputs */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                From
              </span>
              <input
                type="date"
                value={from}
                onChange={(e) => {
                  setPreset("custom");
                  setFrom(e.target.value);
                }}
                className="rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                To
              </span>
              <input
                type="date"
                value={to}
                onChange={(e) => {
                  setPreset("custom");
                  setTo(e.target.value);
                }}
                className="rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={generate}
            disabled={loading || !from || !to}
            className="group mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 transition-transform group-hover:scale-110" />
                {result ? "Regenerate Markdown" : "Generate Markdown"}
              </>
            )}
          </button>
        </div>

        {/* result */}
        <div className="mt-6">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-3"
              >
                <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-muted/70" />
                <div className="h-40 w-full animate-pulse rounded-lg border border-border bg-card/40" />
              </motion.div>
            )}

            {!loading && result && result.count === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-dashed border-border bg-card/30 p-6 text-center"
              >
                <p className="font-serif text-lg text-foreground">
                  Nothing logged in this range.
                </p>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Try a wider window — the dispatch only spans days you actually
                  wrote something down.
                </p>
              </motion.div>
            )}

            {!loading && result && result.count > 0 && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-4"
              >
                {/* masthead */}
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                    Export · {result.rangeLabel}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
                    {result.count} {result.count === 1 ? "entry" : "entries"}
                  </span>
                </div>

                {/* actions */}
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      downloadFile(result.markdown, result.from, result.to)
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition-all hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Download .md</span>
                    <span className="sm:hidden">.md</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(result.markdown, () => setCopiedMd((v) => !v))
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {copiedMd ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    Copy
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(linkUrl, () => setCopiedLink((v) => !v))
                    }
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card/60 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {copiedLink ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <LinkIcon className="h-3.5 w-3.5" />
                    )}
                    <span className="hidden sm:inline">Copy link</span>
                    <span className="sm:hidden">Link</span>
                  </button>
                </div>

                {/* preview */}
                <div className="overflow-hidden rounded-xl border border-border bg-card/50">
                  <div className="flex items-center justify-between border-b border-border px-3 py-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      Preview
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60">
                      first 2000 chars
                    </span>
                  </div>
                  <pre className="max-h-80 overflow-y-auto scroll-area-fancy px-3 py-3 font-mono text-[11px] leading-relaxed text-foreground/85 whitespace-pre-wrap">
                    {preview}
                  </pre>
                </div>
              </motion.div>
            )}

            {!loading && !result && (
              <motion.div
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-xl border border-dashed border-border bg-card/30 p-6 text-center"
              >
                <p className="font-serif text-lg text-foreground">
                  Your export will appear here.
                </p>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Pick a range above and generate a clean Markdown bundle of
                  everything you logged.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SheetContent>
    </Sheet>
  );
}
