"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  QueryProvider,
  useBulkDelete,
  useEntries,
  useProjects,
} from "@/components/providers";
import { Masthead } from "@/components/field/masthead";
import { Composer, type ComposerHandle } from "@/components/field/composer";
import { EntryList } from "@/components/field/entry-list";
import { StatsRail } from "@/components/field/stats-rail";
import { ProjectFilter } from "@/components/field/project-filter";
import { ProjectsSheet } from "@/components/field/projects-sheet";
import { ReportSheet } from "@/components/field/report-sheet";
import { TodaySummary } from "@/components/field/today-summary";
import { GithubSheet } from "@/components/field/github-sheet";
import { ExportSheet } from "@/components/field/export-sheet";
import { Heatmap } from "@/components/field/heatmap";
import { BottomNav, type MobileTab } from "@/components/field/bottom-nav";
import {
  CommandPalette,
  useCommandPalette,
  CommandIcons,
} from "@/components/field/command-palette";
import { LoginCard } from "@/components/field/login-card";
import { LandingPage } from "@/components/field/landing-page";
import { SelectionToolbar } from "@/components/field/selection-toolbar";
import { computeStats } from "@/lib/stats";
import type { SessionUser } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

function FieldNotesApp({ user }: { user: SessionUser }) {
  const router = useRouter();
  const { toast } = useToast();
  const { data: entries = [], isLoading } = useEntries(60);
  const { data: projects = [] } = useProjects();

  const composerRef = React.useRef<ComposerHandle>(null);
  const { open: cmdOpen, setOpen: setCmdOpen } = useCommandPalette();

  // project filter: null = all, "__untagged__" = untagged, otherwise projectId
  const [projectFilter, setProjectFilter] = React.useState<string | null>(null);
  const [projectsOpen, setProjectsOpen] = React.useState(false);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [githubOpen, setGithubOpen] = React.useState(false);
  const [exportOpen, setExportOpen] = React.useState(false);
  const [mobileTab, setMobileTab] = React.useState<MobileTab>("home");

  // Multi-select state
  const [selecting, setSelecting] = React.useState(false);
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());
  const bulkDelete = useBulkDelete();

  const toggleSelect = React.useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const startSelecting = React.useCallback((id: string) => {
    setSelectedIds(new Set([id]));
    setSelecting(true);
  }, []);

  const cancelSelection = React.useCallback(() => {
    setSelecting(false);
    setSelectedIds(new Set());
  }, []);

  // If the selected project gets deleted/archived-out, fall back to "all".
  React.useEffect(() => {
    if (
      projectFilter &&
      projectFilter !== "__untagged__" &&
      !projects.some((p) => p.id === projectFilter && !p.archived)
    ) {
      setProjectFilter(null);
    }
  }, [projects, projectFilter]);

  const filteredEntries = React.useMemo(() => {
    if (projectFilter === null) return entries;
    if (projectFilter === "__untagged__") {
      return entries.filter((e) => !e.projectId);
    }
    return entries.filter((e) => e.projectId === projectFilter);
  }, [entries, projectFilter]);

  // Multi-select handlers (need filteredEntries in scope)
  const selectAll = React.useCallback(() => {
    setSelectedIds(new Set(filteredEntries.map((e) => e.id)));
  }, [filteredEntries]);

  const handleBulkDelete = React.useCallback(async () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    try {
      const deleted = await bulkDelete.mutateAsync(ids);
      toast({
        title: `${deleted} ${deleted === 1 ? "entry" : "entries"} deleted`,
      });
      cancelSelection();
    } catch (e) {
      toast({
        title: "Couldn't delete",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  }, [selectedIds, bulkDelete, toast, cancelSelection]);

  const stats = React.useMemo(
    () => computeStats(filteredEntries),
    [filteredEntries]
  );

  const signOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.refresh();
    } catch {
      toast({ title: "Couldn't sign out", variant: "destructive" });
    }
  };

  const focusComposer = React.useCallback(() => {
    composerRef.current?.focus();
  }, []);

  // Mobile tab handler
  const handleMobileTab = (tab: MobileTab) => {
    setMobileTab(tab);
    if (tab === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (tab === "search") {
      setTimeout(() => {
        const el = document.querySelector<HTMLInputElement>(
          'input[aria-label="Search entries"]'
        );
        el?.focus();
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
    } else if (tab === "projects") {
      setProjectsOpen(true);
    } else if (tab === "report") {
      setReportOpen(true);
    }
  };

  // ⌘N — focus composer (new entry)
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        e.key.toLowerCase() === "n" &&
        !e.shiftKey
      ) {
        // Don't hijack browser "new window" if the user is in an input already
        // and presses it with alt. Plain ⌘N focuses the composer.
        if (!(e.target instanceof HTMLElement && e.target.tagName === "INPUT" && e.altKey)) {
          e.preventDefault();
          focusComposer();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [focusComposer]);

  // The composer's default project follows the active filter (when it's a
  // real project, not "all" or "untagged").
  const composerProjectId =
    projectFilter && projectFilter !== "__untagged__" ? projectFilter : null;
  const activeFilterProject = projects.find((p) => p.id === projectFilter);

  // Command palette actions
  const commandActions = React.useMemo(
    () => [
      {
        id: "new-entry",
        label: "New entry",
        onSelect: focusComposer,
        shortcut: "⌘N",
        icon: CommandIcons.Plus,
        group: "actions" as const,
      },
      {
        id: "ai-report",
        label: "Generate AI report",
        onSelect: () => setReportOpen(true),
        icon: CommandIcons.Sparkles,
        group: "actions" as const,
      },
      {
        id: "manage-projects",
        label: "Manage projects",
        onSelect: () => setProjectsOpen(true),
        icon: CommandIcons.FolderKanban,
        group: "actions" as const,
      },
      ...projects
        .filter((p) => !p.archived)
        .map((p) => ({
          id: `filter-${p.id}`,
          label: `Filter by ${p.name}`,
          onSelect: () => setProjectFilter(p.id),
          icon: CommandIcons.LayoutGrid,
          group: "navigate" as const,
        })),
      {
        id: "show-all",
        label: "Show all projects",
        onSelect: () => setProjectFilter(null),
        icon: CommandIcons.LayoutGrid,
        group: "navigate" as const,
      },
      {
        id: "sign-out",
        label: "Sign out",
        onSelect: signOut,
        icon: CommandIcons.LogOut,
        group: "settings" as const,
      },
    ],
    [focusComposer, projects, signOut]
  );

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <Masthead
        streak={stats.streak}
        weekCount={stats.weekCount}
        userName={user.name}
        onOpenProjects={() => setProjectsOpen(true)}
        onOpenReport={() => setReportOpen(true)}
        onOpenGithub={() => setGithubOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onSignOut={signOut}
        onOpenCommand={() => setCmdOpen(true)}
        onNewEntry={focusComposer}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-28 sm:px-6 sm:py-10 sm:pb-10">
        {/* active filter banner */}
        {activeFilterProject && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
              Filtering by
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-2.5 py-0.5 font-mono text-[11px]">
              <span
                aria-hidden
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: `var(--color-proj-${activeFilterProject.color})`,
                }}
              />
              {activeFilterProject.name}
            </span>
            <button
              type="button"
              onClick={() => setProjectFilter(null)}
              className="font-mono text-[10px] uppercase tracking-wider text-primary hover:underline"
            >
              Clear
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="flex flex-col gap-6">
            <Composer ref={composerRef} defaultProjectId={composerProjectId} />
            <TodaySummary entries={entries} />
            {isLoading ? (
              <EntriesSkeleton />
            ) : (
              <EntryList
                entries={filteredEntries}
                onNewEntry={focusComposer}
                selecting={selecting}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
                onStartSelecting={startSelecting}
              />
            )}
          </div>

          <div className="flex flex-col gap-4 lg:sticky lg:top-36 lg:self-start">
            <Heatmap />
            <StatsRail stats={stats} />
            <ProjectFilter
              selected={projectFilter}
              onSelect={setProjectFilter}
              entries={entries}
            />
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-border/60 bg-background/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Field Notes · a daily work dispatch
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            Signed in as {user.email}
          </p>
        </div>
      </footer>

      <ProjectsSheet open={projectsOpen} onOpenChange={setProjectsOpen} />
      <ReportSheet open={reportOpen} onOpenChange={setReportOpen} />
      <GithubSheet open={githubOpen} onOpenChange={setGithubOpen} />
      <ExportSheet open={exportOpen} onOpenChange={setExportOpen} />
      <CommandPalette
        open={cmdOpen}
        onOpenChange={setCmdOpen}
        actions={commandActions}
      />

      {/* Selection toolbar (appears when in multi-select mode) */}
      {selecting && (
        <SelectionToolbar
          count={selectedIds.size}
          onSelectAll={selectAll}
          onDelete={handleBulkDelete}
          onCancel={cancelSelection}
          deleting={bulkDelete.isPending}
        />
      )}

      {/* Floating mobile bottom nav */}
      <BottomNav
        active={mobileTab}
        onTabChange={handleMobileTab}
        onNewEntry={focusComposer}
        onOpenGithub={() => setGithubOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onSignOut={signOut}
      />
    </div>
  );
}

function EntriesSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      {[0, 1].map((g) => (
        <div key={g} className="flex flex-col gap-3">
          <div className="h-6 w-40 animate-pulse rounded bg-muted" />
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl border border-border bg-card/40"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// AppShell wraps both the landing/login screen and the authenticated app in a
// single QueryProvider so hooks called inside FieldNotesApp / LoginCard have a client.
export function AppShell({
  initialSession,
}: {
  initialSession: SessionUser | null;
}) {
  // When signed out, show the landing page by default; "Get started" reveals
  // the auth card (sign-in / sign-up).
  const [authView, setAuthView] = React.useState(false);

  if (initialSession) {
    return (
      <QueryProvider>
        <FieldNotesApp user={initialSession} />
      </QueryProvider>
    );
  }

  if (authView) {
    return (
      <QueryProvider>
        <LoginCard onBack={() => setAuthView(false)} />
      </QueryProvider>
    );
  }

  return <LandingPage onGetStarted={() => setAuthView(true)} />;
}
