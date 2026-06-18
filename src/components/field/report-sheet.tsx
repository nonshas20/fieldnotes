"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Loader2,
  CalendarRange,
  RefreshCw,
  Quote,
  TrendingUp,
  Compass,
} from "lucide-react";
import { fetchReport, type Report, type ReportResponse } from "./report-types";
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

export function ReportSheet({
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
  const [result, setResult] = React.useState<ReportResponse | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Initialize from/to from the preset.
  React.useEffect(() => {
    if (!open) return;
    const r = presetRange(preset);
    setFrom(r.from);
    setTo(r.to);
  }, [open, preset]);

  const generate = async () => {
    if (!from || !to) {
      toast({ title: "Pick a date range first", variant: "destructive" });
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetchReport(from, to);
      setResult(res);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to generate.";
      setError(msg);
      toast({ title: "Report failed", description: msg, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const rangeLabel = React.useMemo(() => {
    if (!from || !to) return "";
    if (from === to) return formatPretty(from);
    return `${formatPretty(from)} → ${formatPretty(to)}`;
  }, [from, to]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto scroll-area-fancy px-5 pb-8 sm:max-w-lg sm:px-6 lg:max-w-xl"
      >
        <SheetHeader className="px-0 pt-1">
          <SheetTitle className="flex items-center gap-2 font-serif text-2xl">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Dispatch
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Generate an editorial summary of your logged work over a custom
            date range.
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
                <Sparkles className="h-4 w-4 transition-transform group-hover:scale-110" />
                {result ? "Regenerate report" : "Generate report"}
              </>
            )}
          </button>
        </div>

        {/* result / states */}
        <div className="mt-6">
          <AnimatePresence mode="wait">
            {loading && <LoadingState />}
            {error && !loading && <ErrorState message={error} />}
            {result && !loading && (
              <ReportView result={result} rangeLabel={rangeLabel} />
            )}
            {!loading && !error && !result && (
              <IdleState onUsePreset={(p) => setPreset(p)} />
            )}
          </AnimatePresence>
        </div>
      </SheetContent>
    </Sheet>
  );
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

function IdleState({ onUsePreset }: { onUsePreset: (p: Preset) => void }) {
  return (
    <motion.div
      key="idle"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="rounded-xl border border-dashed border-border bg-card/30 p-6 text-center"
    >
      <p className="font-serif text-lg text-foreground">
        Your dispatch will appear here.
      </p>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
        Pick a range above and generate an AI-written editorial summary of the
        work you logged — highlights, themes, project notes, and an outlook.
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => onUsePreset("today")}
          className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-muted-foreground hover:border-foreground/30 hover:text-foreground"
        >
          Try today
        </button>
        <button
          type="button"
          onClick={() => onUsePreset("7d")}
          className="rounded-full border border-border px-3 py-1 font-mono text-[11px] uppercase tracking-wide text-muted-foreground hover:border-foreground/30 hover:text-foreground"
        >
          Try last 7 days
        </button>
      </div>
    </motion.div>
  );
}

function LoadingState() {
  return (
    <motion.div
      key="loading"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
      <div className="h-4 w-full animate-pulse rounded bg-muted/70" />
      <div className="h-4 w-5/6 animate-pulse rounded bg-muted/70" />
      <div className="mt-2 flex flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-12 animate-pulse rounded-lg border border-border bg-card/40"
          />
        ))}
      </div>
      <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
        The editor is reading your dispatch…
      </p>
    </motion.div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <motion.div
      key="error"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"
    >
      <p className="font-serif text-lg text-foreground">Couldn't generate.</p>
      <p className="mt-1 text-sm text-muted-foreground">{message}</p>
      <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
        Try a different range, or regenerate in a moment.
      </p>
    </motion.div>
  );
}

function ReportView({
  result,
  rangeLabel,
}: {
  result: ReportResponse;
  rangeLabel: string;
}) {
  const { report: r, meta } = result;
  return (
    <motion.article
      key="report"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-5"
    >
      {/* masthead */}
      <div className="border-b border-border pb-4">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Dispatch · {rangeLabel}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/70">
            {meta.entryCount} entr{meta.entryCount === 1 ? "y" : "ies"}
          </span>
        </div>
        <h2 className="font-serif text-2xl leading-tight text-foreground">
          {r.headline}
        </h2>
      </div>

      {/* summary */}
      <p className="font-serif text-base leading-relaxed text-foreground/90">
        {r.summary}
      </p>

      {/* themes */}
      {r.themes.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {r.themes.map((t, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-primary"
            >
              <TrendingUp className="h-3 w-3" />
              {t}
            </span>
          ))}
        </div>
      )}

      {/* highlights */}
      {r.highlights.length > 0 && (
        <Section title="Highlights">
          <ul className="flex flex-col gap-2.5">
            {r.highlights.map((h, i) => (
              <li key={i} className="flex gap-2.5">
                <span className="mt-0.5 font-mono text-[11px] text-primary tabular-nums">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm leading-relaxed text-foreground/90">
                  {h}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* project notes */}
      {r.projectNotes.length > 0 && (
        <Section title="By project">
          <div className="flex flex-col gap-2.5">
            {r.projectNotes.map((p, i) => (
              <div
                key={i}
                className="flex flex-col gap-0.5 rounded-lg border border-border bg-card/40 px-3 py-2"
              >
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {p.project}
                </span>
                <span className="text-sm leading-relaxed text-foreground/90">
                  {p.note}
                </span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* focus + outlook */}
      {r.focusNote && (
        <Section title="Focus" icon={<Quote className="h-3.5 w-3.5" />}>
          <p className="text-sm italic leading-relaxed text-muted-foreground">
            {r.focusNote}
          </p>
        </Section>
      )}

      {r.outlook && (
        <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
          <Compass className="h-5 w-5 shrink-0 text-primary" />
          <div>
            <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              Outlook
            </p>
            <p className="text-sm leading-relaxed text-foreground/90">
              {r.outlook}
            </p>
          </div>
        </div>
      )}

      {/* footer meta */}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground/60">
          AI · {meta.model}
        </span>
        <RefreshCw className="h-3 w-3 text-muted-foreground/40" />
      </div>
    </motion.article>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {icon}
        {title}
      </h3>
      {children}
    </section>
  );
}
