"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { FolderKanban, LogOut, Sparkles, Search, Plus, Github, Download } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

interface MastheadProps {
  streak: number;
  weekCount: number;
  userName?: string;
  onOpenProjects?: () => void;
  onOpenReport?: () => void;
  onOpenGithub?: () => void;
  onOpenExport?: () => void;
  onSignOut?: () => void;
  onOpenCommand?: () => void;
  onNewEntry?: () => void;
}

export function Masthead({
  streak,
  weekCount,
  userName,
  onOpenProjects,
  onOpenReport,
  onOpenGithub,
  onOpenExport,
  onSignOut,
  onOpenCommand,
  onNewEntry,
}: MastheadProps) {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      {/* top utility bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Field Notes
        </span>
        <div className="hidden items-center gap-1.5 sm:flex">
          {/* command palette trigger */}
          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden items-center gap-1.5 rounded-full border border-border bg-card/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            Search
            <kbd className="ml-0.5 rounded bg-muted px-1 py-0.5 text-[9px] text-muted-foreground">
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            onClick={onOpenProjects}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-border bg-card/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            )}
          >
            <FolderKanban className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Projects</span>
          </button>
          <button
            type="button"
            onClick={onOpenReport}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-primary transition-colors hover:bg-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Report</span>
          </button>
          {onOpenGithub && (
            <button
              type="button"
              onClick={onOpenGithub}
              aria-label="GitHub settings"
              title="GitHub integration"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Github className="h-3.5 w-3.5" />
            </button>
          )}
          {onOpenExport && (
            <button
              type="button"
              onClick={onOpenExport}
              aria-label="Export entries"
              title="Export as Markdown"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
          )}
          <ThemeToggle />
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title={userName ? `Sign out (${userName})` : "Sign out"}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* masthead rule */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rule-line h-px w-full" />
      </div>

      {/* big editorial date + edition meta */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 py-5 sm:grid-cols-[1fr_auto] sm:items-end sm:px-6 sm:py-6">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {weekday}
          </p>
          <div className="flex items-end gap-3">
            <h1 className="font-serif text-4xl leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              {monthDay}
            </h1>
            {onNewEntry && (
              <button
                type="button"
                onClick={onNewEntry}
                className="group mb-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                aria-label="New entry"
                title="New entry (⌘N)"
              >
                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
              </button>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start gap-1 sm:items-end"
        >
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Edition No.
            </span>
            <span className="font-serif text-2xl text-foreground tabular-nums">
              {streak > 0 ? streak : 1}
            </span>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {weekCount} this week{streak > 0 ? ` · ${streak}-day streak` : ""}
          </p>
        </motion.div>
      </div>

      {/* double rule */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rule-line h-px w-full" />
      </div>
    </header>
  );
}
