"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Home,
  Search,
  Plus,
  FolderKanban,
  Sparkles,
  MoreHorizontal,
  Github,
  Download,
  LogOut,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type MobileTab = "home" | "search" | "projects" | "report";

interface BottomNavProps {
  active: MobileTab;
  onTabChange: (tab: MobileTab) => void;
  onNewEntry: () => void;
  onOpenGithub: () => void;
  onOpenExport: () => void;
  onSignOut: () => void;
}

const TABS: { id: MobileTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "report", label: "AI", icon: Sparkles },
];

export function BottomNav({
  active,
  onTabChange,
  onNewEntry,
  onOpenGithub,
  onOpenExport,
  onSignOut,
}: BottomNavProps) {
  const [moreOpen, setMoreOpen] = React.useState(false);

  return (
    <>
      <motion.nav
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"
        aria-label="Mobile navigation"
      >
        <div className="relative flex w-full max-w-sm items-center justify-between rounded-full border border-border/60 bg-card/80 px-2 py-2 shadow-2xl backdrop-blur-xl">
          <NavButton tab="home" active={active} onClick={() => onTabChange("home")} icon={Home} label="Home" />
          <NavButton tab="search" active={active} onClick={() => onTabChange("search")} icon={Search} label="Search" />

          <button
            type="button"
            onClick={onNewEntry}
            aria-label="New entry"
            className="group relative -mt-6 flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 transition-all hover:brightness-105 active:scale-90"
          >
            <Plus className="h-5 w-5 transition-transform group-hover:rotate-90" />
            <span className="absolute inset-0 -z-10 rounded-full bg-primary/30 animate-ping opacity-20" />
          </button>

          <NavButton tab="projects" active={active} onClick={() => onTabChange("projects")} icon={FolderKanban} label="Projects" />

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-label="More"
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 transition-colors",
              moreOpen ? "text-primary" : "text-muted-foreground"
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="font-mono text-[8px] uppercase tracking-wider">More</span>
          </button>
        </div>
      </motion.nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl px-5 pb-8 pt-3">
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" />
          <SheetHeader className="px-0">
            <SheetTitle className="font-serif text-xl">More</SheetTitle>
          </SheetHeader>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <MoreButton icon={Github} label="GitHub" onClick={() => { setMoreOpen(false); onOpenGithub(); }} />
            <MoreButton icon={Download} label="Export" onClick={() => { setMoreOpen(false); onOpenExport(); }} />
            <ThemeButton />
            <MoreButton icon={LogOut} label="Sign out" onClick={() => { setMoreOpen(false); onSignOut(); }} danger />
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function NavButton({
  tab,
  active,
  onClick,
  icon: Icon,
  label,
}: {
  tab: MobileTab;
  active: MobileTab;
  onClick: () => void;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  const isActive = active === tab;
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 transition-colors"
      aria-pressed={isActive}
    >
      <Icon className={cn("h-5 w-5 transition-colors", isActive ? "text-primary" : "text-muted-foreground")} />
      <span className={cn("font-mono text-[8px] uppercase tracking-wider transition-colors", isActive ? "text-primary" : "text-muted-foreground")}>
        {label}
      </span>
      {isActive && (
        <motion.span
          layoutId="mobile-nav-active"
          className="absolute -top-0.5 h-1 w-6 rounded-full bg-primary"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}
    </button>
  );
}

function MoreButton({
  icon: Icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl border border-border bg-card/50 p-4 transition-colors hover:border-foreground/20",
        danger && "hover:border-destructive/30 hover:bg-destructive/5"
      )}
    >
      <Icon className={cn("h-5 w-5", danger ? "text-destructive" : "text-primary")} />
      <span className={cn("font-mono text-[10px] uppercase tracking-wider", danger ? "text-destructive" : "text-foreground")}>
        {label}
      </span>
    </button>
  );
}

function ThemeButton() {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card/50 p-4 transition-colors hover:border-foreground/20"
    >
      {isDark ? <Sun className="h-5 w-5 text-primary" /> : <Moon className="h-5 w-5 text-primary" />}
      <span className="font-mono text-[10px] uppercase tracking-wider text-foreground">
        {isDark ? "Light" : "Dark"}
      </span>
    </button>
  );
}
