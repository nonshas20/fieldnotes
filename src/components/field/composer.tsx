"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, ChevronDown, Loader2, CornerDownLeft, Wand2, Undo2, CalendarDays } from "lucide-react";
import { CategoryPicker } from "./category-chip";
import { FocusPips } from "./focus-pips";
import { ProjectSelect } from "./project-select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCreateEntry, useProjects } from "@/components/providers";
import { useToast } from "@/hooks/use-toast";
import { type Category, toDateKey } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface ComposerHandle {
  focus: () => void;
}

export const Composer = React.forwardRef<
  ComposerHandle,
  {
    defaultDate?: string;
    defaultProjectId?: string | null;
  }
>(function Composer({ defaultDate, defaultProjectId }, ref) {
  const [title, setTitle] = React.useState("");
  const [note, setNote] = React.useState("");
  const [showNote, setShowNote] = React.useState(false);
  const [category, setCategory] = React.useState<Category>("shipped");
  const [focus, setFocus] = React.useState(3);
  const [projectId, setProjectId] = React.useState<string | null>(
    defaultProjectId ?? null
  );
  // The work-day this entry will be logged against (defaults to today).
  const [date, setDate] = React.useState<string>(defaultDate ?? toDateKey());
  const [dateOpen, setDateOpen] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  // AI enhance state
  const [enhancing, setEnhancing] = React.useState(false);
  const [previousTitle, setPreviousTitle] = React.useState<string | null>(null);

  const create = useCreateEntry();
  const { data: projects = [] } = useProjects();
  const { toast } = useToast();

  // Expose focus to parent (for ⌘N).
  React.useImperativeHandle(ref, () => ({
    focus: () => {
      textareaRef.current?.focus();
      textareaRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    },
  }));

  // When the active project filter changes, follow it in the composer.
  React.useEffect(() => {
    setProjectId(defaultProjectId ?? null);
  }, [defaultProjectId]);

  // auto-grow textarea
  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [title]);

  const reset = React.useCallback(() => {
    setTitle("");
    setNote("");
    setShowNote(false);
    setFocus(3);
    setPreviousTitle(null);
    setDate(defaultDate ?? toDateKey());
    requestAnimationFrame(() => textareaRef.current?.focus());
  }, [defaultDate]);

  const submit = React.useCallback(async () => {
    const t = title.trim();
    if (!t) {
      toast({
        title: "Nothing to log yet",
        description: "Write what you shipped, then log it.",
        variant: "destructive",
      });
      textareaRef.current?.focus();
      return;
    }
    try {
      await create.mutateAsync({
        title: t,
        note: note.trim() || undefined,
        category,
        focus,
        date,
        projectId,
      });
      reset();
    } catch (e) {
      toast({
        title: "Couldn't log that",
        description: e instanceof Error ? e.message : "Try again in a moment.",
        variant: "destructive",
      });
    }
  }, [title, note, category, focus, date, projectId, create, reset, toast]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  const enhance = async () => {
    const t = title.trim();
    if (!t || enhancing) return;
    setEnhancing(true);
    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          text: t,
          category,
          note: note.trim() || undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        text?: string;
        error?: string;
      };
      if (!res.ok || !data.text) {
        throw new Error(data.error ?? "Couldn't enhance that.");
      }
      // Keep the original so the user can undo.
      if (title !== data.text) {
        setPreviousTitle(t);
      }
      setTitle(data.text);
      requestAnimationFrame(() => textareaRef.current?.focus());
    } catch (e) {
      toast({
        title: "Couldn't enhance",
        description: e instanceof Error ? e.message : "Try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setEnhancing(false);
    }
  };

  const undoEnhance = () => {
    if (previousTitle !== null) {
      setTitle(previousTitle);
      setPreviousTitle(null);
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  };

  return (
    <motion.section
      layout
      className="relative rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-5 sm:p-6 shadow-sm"
    >
      {/* tiny header */}
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono uppercase text-[10px] tracking-[0.2em] text-muted-foreground">
          New entry
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] text-muted-foreground">
          <CornerDownLeft className="h-3 w-3" /> ⌘ + ⏎ to log
        </span>
      </div>

      <textarea
        ref={textareaRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={onKeyDown}
        rows={1}
        placeholder="What did you ship today?"
        aria-label="Accomplishment"
        className="w-full resize-none bg-transparent font-serif text-xl sm:text-2xl leading-snug text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
      />

      {/* Enhance row — appears once there's text to polish */}
      <AnimatePresence initial={false}>
        {title.trim().length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={enhance}
                disabled={enhancing}
                className={cn(
                  "group/enhance inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60",
                  previousTitle !== null
                    ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
                    : "border-border bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-primary"
                )}
              >
                {enhancing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5 transition-transform group-hover/enhance:scale-110" />
                )}
                {previousTitle !== null ? "Re-enhance" : "Enhance"}
              </button>
              {previousTitle !== null && (
                <button
                  type="button"
                  onClick={undoEnhance}
                  className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[11px] uppercase tracking-wide text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  Undo
                </button>
              )}
              <span className="hidden sm:inline font-mono text-[10px] text-muted-foreground/60">
                AI expands your draft into a richer 2-3 sentence note
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {showNote && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              placeholder="Add context, outcome, or a link…"
              aria-label="Optional note"
              className="mt-3 w-full resize-none rounded-lg border border-border bg-background/50 p-3 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex flex-col gap-3">
        <CategoryPicker value={category} onChange={setCategory} size="sm" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <ProjectSelect
              projects={projects}
              value={projectId}
              onChange={setProjectId}
            />
            <FocusPips value={focus} onChange={setFocus} />
            <Popover open={dateOpen} onOpenChange={setDateOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground",
                    date !== toDateKey() && "border-primary/40 text-primary"
                  )}
                  title="Pick a different day"
                >
                  <CalendarDays className="h-3 w-3" />
                  {date === toDateKey() ? "Today" : formatDateShort(date)}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={parseDate(date)}
                  onSelect={(d) => {
                    if (d) {
                      setDate(toDateKey(d));
                      setDateOpen(false);
                    }
                  }}
                  disabled={(d) => d > new Date() || d < new Date("2024-01-01")}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <button
              type="button"
              onClick={() => setShowNote((s) => !s)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground",
                showNote && "border-foreground/30 text-foreground"
              )}
            >
              <ChevronDown
                className={cn(
                  "h-3 w-3 transition-transform",
                  showNote && "rotate-180"
                )}
              />
              Note
            </button>
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={create.isPending}
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {create.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
            )}
            Log it
          </button>
        </div>
      </div>
    </motion.section>
  );
});

// --- date helpers ---

function parseDate(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDateShort(key: string): string {
  const d = parseDate(key);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
