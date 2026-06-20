"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Trash2, Pencil, Check, X, CheckCircle, CalendarDays } from "lucide-react";
import { CATEGORY_MAP, type Entry, type Category, toDateKey } from "@/lib/types";
import { CategoryPicker } from "./category-chip";
import { FocusPips } from "./focus-pips";
import { ProjectBadge } from "./project-badge";
import { ProjectSelect } from "./project-select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  useDeleteEntry,
  useProjects,
  useUpdateEntry,
} from "@/components/providers";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface EntryCardProps {
  entry: Entry;
  selecting?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onStartSelecting?: (id: string) => void;
}

export function EntryCard({
  entry,
  selecting = false,
  selected = false,
  onToggleSelect,
  onStartSelecting,
}: EntryCardProps) {
  const [editing, setEditing] = React.useState(false);
  const [title, setTitle] = React.useState(entry.title);
  const [note, setNote] = React.useState(entry.note ?? "");
  const [category, setCategory] = React.useState<Category>(
    entry.category as Category
  );
  const [focus, setFocus] = React.useState(entry.focus);
  const [projectId, setProjectId] = React.useState<string | null>(
    entry.projectId
  );
  const [editDate, setEditDate] = React.useState<string>(entry.date);
  const [dateOpen, setDateOpen] = React.useState(false);

  const del = useDeleteEntry();
  const update = useUpdateEntry();
  const { data: projects = [] } = useProjects();
  const { toast } = useToast();

  const meta = CATEGORY_MAP[entry.category] ?? CATEGORY_MAP.other;
  const project = projects.find((p) => p.id === entry.projectId) ?? null;
  const time = new Date(entry.createdAt).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  const startEdit = () => {
    setTitle(entry.title);
    setNote(entry.note ?? "");
    setCategory(entry.category as Category);
    setFocus(entry.focus);
    setProjectId(entry.projectId);
    setEditDate(entry.date);
    setEditing(true);
  };

  const save = async () => {
    if (!title.trim()) return;
    try {
      await update.mutateAsync({
        id: entry.id,
        patch: {
          title: title.trim(),
          note: note.trim(),
          category,
          focus,
          projectId,
          date: editDate,
        },
      });
      setEditing(false);
    } catch (e) {
      toast({
        title: "Couldn't save",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  const remove = async () => {
    try {
      await del.mutateAsync(entry.id);
      toast({ title: "Entry removed" });
    } catch {
      toast({ title: "Couldn't remove", variant: "destructive" });
    }
  };

  // Long-press detection for mobile: hold 500ms to enter selection mode.
  const longPressTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFired = React.useRef(false);

  const startLongPress = () => {
    if (selecting || editing) return;
    longPressFired.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressFired.current = true;
      onStartSelecting?.(entry.id);
    }, 500);
  };
  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  if (editing) {
    return (
      <motion.div
        layout
        className="relative overflow-hidden rounded-xl border border-primary/30 bg-card p-4 pl-5 shadow-sm"
      >
        <span
          aria-hidden
          className="absolute left-0 top-0 h-full w-1"
          style={{ backgroundColor: `var(--${meta.colorVar})` }}
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          className="w-full bg-transparent font-serif text-lg text-foreground focus:outline-none"
        />
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="Note…"
          className="mt-2 w-full resize-none rounded-lg border border-border bg-background/50 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
        <div className="mt-3 flex flex-col gap-3">
          <CategoryPicker value={category} onChange={setCategory} size="sm" />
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
                    editDate !== toDateKey() && "border-primary/40 text-primary"
                  )}
                  title="Change date"
                >
                  <CalendarDays className="h-3 w-3" />
                  {editDate === toDateKey() ? "Today" : formatDateShort(editDate)}
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={parseDateKey(editDate)}
                  onSelect={(d) => {
                    if (d) {
                      setEditDate(toDateKey(d));
                      setDateOpen(false);
                    }
                  }}
                  disabled={(d) => d > new Date() || d < new Date("2024-01-01")}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          <button
            onClick={() => setEditing(false)}
            className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" /> Cancel
          </button>
          <button
            onClick={save}
            disabled={update.isPending}
            className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs text-primary-foreground hover:brightness-105 disabled:opacity-60"
          >
            <Check className="h-3.5 w-3.5" /> Save
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8, transition: { duration: 0.2 } }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={selecting ? undefined : { y: -1 }}
      onClick={
        selecting
          ? () => onToggleSelect?.(entry.id)
          : undefined
      }
      onPointerDown={startLongPress}
      onPointerUp={cancelLongPress}
      onPointerLeave={cancelLongPress}
      onPointerCancel={cancelLongPress}
      onMouseDown={startLongPress}
      onMouseUp={cancelLongPress}
      onMouseLeave={cancelLongPress}
      className={cn(
        "group relative overflow-hidden rounded-xl border bg-card p-4 pl-5 shadow-sm transition-all duration-200 touch-pan-y",
        selecting
          ? "cursor-pointer"
          : "hover:border-foreground/20 hover:shadow-md",
        selected && "border-primary ring-1 ring-primary/30 bg-primary/5"
      )}
    >
      {/* category color rail */}
      <span
        aria-hidden
        className="absolute left-0 top-0 h-full w-1 transition-all duration-200 group-hover:w-1.5"
        style={{ backgroundColor: `var(--${meta.colorVar})` }}
      />

      {/* selection checkbox (desktop) — appears when selecting */}
      {selecting && (
        <div className="absolute right-3 top-3 z-10">
          <CheckCircle
            className={cn(
              "h-5 w-5 transition-colors",
              selected ? "text-primary" : "text-muted-foreground/30"
            )}
            fill={selected ? "currentColor" : "none"}
          />
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider"
              style={{ color: `var(--${meta.colorVar})` }}
            >
              <span aria-hidden>{meta.glyph}</span>
              {meta.label}
            </span>
            {project && <ProjectBadge project={project} />}
            <span className="font-mono text-[10px] text-muted-foreground/70">
              · {time}
            </span>
          </div>

          <h3 className="font-serif text-lg leading-snug text-foreground">
            {entry.title}
          </h3>

          {entry.note && (
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
              {entry.note}
            </p>
          )}

          <div className="mt-2.5 flex items-center gap-3">
            <FocusPips value={entry.focus} readOnly size="sm" />
          </div>
        </div>

        {/* hover actions */}
        <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <button
            onClick={startEdit}
            aria-label="Edit entry"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={remove}
            aria-label="Delete entry"
            disabled={del.isPending}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

// --- date helpers ---

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDateShort(key: string): string {
  const d = parseDateKey(key);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
