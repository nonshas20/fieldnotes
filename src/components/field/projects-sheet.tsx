"use client";

import * as React from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Plus, Trash2, Loader2, FolderKanban, Check, RotateCcw } from "lucide-react";
import {
  useCreateProject,
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from "@/components/providers";
import { PROJECT_COLORS, type ProjectColor } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export function ProjectsSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: projects = [], isLoading } = useProjects();
  const create = useCreateProject();
  const update = useUpdateProject();
  const del = useDeleteProject();
  const { toast } = useToast();

  const [name, setName] = React.useState("");
  const [color, setColor] = React.useState<ProjectColor>("pine");

  const active = projects.filter((p) => !p.archived);
  const archived = projects.filter((p) => p.archived);

  const addProject = async () => {
    const n = name.trim();
    if (!n) return;
    try {
      await create.mutateAsync({ name: n, color });
      setName("");
      toast({ title: "Project added" });
    } catch (e) {
      toast({
        title: "Couldn't add project",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  const rename = async (p: (typeof projects)[number], next: string) => {
    const n = next.trim();
    if (!n || n === p.name) return;
    try {
      await update.mutateAsync({ id: p.id, patch: { name: n } });
    } catch {
      toast({ title: "Couldn't rename", variant: "destructive" });
    }
  };

  const recolor = async (p: (typeof projects)[number], c: ProjectColor) => {
    try {
      await update.mutateAsync({ id: p.id, patch: { color: c } });
    } catch {
      toast({ title: "Couldn't update color", variant: "destructive" });
    }
  };

  const toggleArchive = async (p: (typeof projects)[number]) => {
    try {
      await update.mutateAsync({ id: p.id, patch: { archived: !p.archived } });
    } catch {
      toast({ title: "Couldn't update project", variant: "destructive" });
    }
  };

  const remove = async (p: (typeof projects)[number]) => {
    try {
      await del.mutateAsync(p.id);
      toast({ title: "Project deleted", description: "Its entries are now untagged." });
    } catch (e) {
      toast({
        title: "Couldn't delete project",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto scroll-area-fancy px-5 pb-8 sm:max-w-md sm:px-6"
      >
        <SheetHeader className="px-0 pt-1">
          <SheetTitle className="flex items-center gap-2 font-serif text-2xl">
            <FolderKanban className="h-5 w-5 text-primary" />
            Projects
          </SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Tag your entries by project so you can filter the dispatch by
            what you worked on.
          </SheetDescription>
        </SheetHeader>

        {/* new project form */}
        <div className="mt-6 rounded-xl border border-border bg-card/50 p-4">
          <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            New project
          </p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addProject();
              }
            }}
            placeholder="e.g. Intranet Refresh"
            className="w-full rounded-lg border border-border bg-background/60 px-3 py-2 text-sm focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-ring/30"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={`Color ${c.label}`}
                onClick={() => setColor(c.id)}
                className={cn(
                  "h-6 w-6 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  color === c.id &&
                    "ring-2 ring-offset-2 ring-offset-card ring-foreground/40"
                )}
                style={{ backgroundColor: `var(--color-${c.colorVar})` }}
              >
                {color === c.id && (
                  <Check
                    className={cn(
                      "mx-auto h-3.5 w-3.5",
                      c.light ? "text-foreground" : "text-white"
                    )}
                  />
                )}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={addProject}
            disabled={create.isPending || !name.trim()}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {create.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add project
              </>
            )}
          </button>
        </div>

        {/* list */}
        <div className="mt-6 flex flex-col gap-2">
          <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            {active.length > 0 ? "Active" : "No projects yet"}
          </p>
          {isLoading ? (
            <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : (
            active.map((p) => (
              <ProjectRow
                key={p.id}
                project={p}
                onRename={(n) => rename(p, n)}
                onRecolor={(c) => recolor(p, c)}
                onArchive={() => toggleArchive(p)}
                onDelete={() => remove(p)}
                updating={update.isPending}
              />
            ))
          )}
        </div>

        {archived.length > 0 && (
          <div className="mt-6 flex flex-col gap-2">
            <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Archived
            </p>
            {archived.map((p) => (
              <ProjectRow
                key={p.id}
                project={p}
                onRename={(n) => rename(p, n)}
                onRecolor={(c) => recolor(p, c)}
                onArchive={() => toggleArchive(p)}
                onDelete={() => remove(p)}
                updating={update.isPending}
                dimmed
              />
            ))}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function ProjectRow({
  project,
  onRename,
  onRecolor,
  onArchive,
  onDelete,
  updating,
  dimmed,
}: {
  project: {
    id: string;
    name: string;
    color: ProjectColor;
    archived: boolean;
  };
  onRename: (n: string) => void;
  onRecolor: (c: ProjectColor) => void;
  onArchive: () => void;
  onDelete: () => void;
  updating: boolean;
  dimmed?: boolean;
}) {
  const [editing, setEditing] = React.useState(false);
  const [name, setName] = React.useState(project.name);
  const [openColors, setOpenColors] = React.useState(false);

  React.useEffect(() => setName(project.name), [project.name]);

  const commit = () => {
    setEditing(false);
    onRename(name);
  };

  return (
    <div
      className={cn(
        "relative flex items-center gap-2 rounded-xl border border-border bg-card/50 p-2.5 pl-3",
        dimmed && "opacity-60"
      )}
    >
      {/* color swatch (click toggles color picker) */}
      <div className="relative">
        <button
          type="button"
          aria-label="Change color"
          onClick={() => setOpenColors((o) => !o)}
          className="h-5 w-5 rounded-full ring-2 ring-border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-ring/50"
          style={{ backgroundColor: `var(--color-proj-${project.color})` }}
        />
        {openColors && (
          <div className="absolute left-0 top-7 z-10 flex gap-1 rounded-lg border border-border bg-popover p-1.5 shadow-md">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={`Color ${c.label}`}
                onClick={() => {
                  onRecolor(c.id);
                  setOpenColors(false);
                }}
                className={cn(
                  "h-5 w-5 rounded-full transition-transform hover:scale-110",
                  project.color === c.id &&
                    "ring-2 ring-foreground/50 ring-offset-1 ring-offset-popover"
                )}
                style={{ backgroundColor: `var(--color-${c.colorVar})` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* name (inline editable) */}
      {editing ? (
        <input
          value={name}
          autoFocus
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            }
            if (e.key === "Escape") {
              setName(project.name);
              setEditing(false);
            }
          }}
          className="min-w-0 flex-1 rounded border border-border bg-background/60 px-2 py-1 text-sm focus:border-primary/50 focus:outline-none"
        />
      ) : (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="min-w-0 flex-1 truncate text-left text-sm text-foreground hover:text-primary"
          title="Click to rename"
        >
          {project.name}
        </button>
      )}

      {/* archive toggle */}
      <button
        type="button"
        onClick={onArchive}
        disabled={updating}
        aria-label={project.archived ? "Unarchive" : "Archive"}
        title={project.archived ? "Unarchive" : "Archive"}
        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>

      {/* delete */}
      <button
        type="button"
        onClick={onDelete}
        disabled={updating}
        aria-label="Delete project"
        title="Delete"
        className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
