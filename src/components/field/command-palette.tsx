"use client";

import * as React from "react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import {
  Feather,
  FolderKanban,
  Sparkles,
  Sun,
  Moon,
  LogOut,
  LayoutGrid,
  Plus,
} from "lucide-react";
import { useTheme } from "next-themes";

export interface CommandAction {
  id: string;
  label: string;
  onSelect: () => void;
  keywords?: string;
  shortcut?: string;
  icon: React.ComponentType<{ className?: string }>;
  group: "actions" | "navigate" | "settings";
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actions: Omit<CommandAction, "id">[];
}

export function CommandPalette({
  open,
  onOpenChange,
  actions,
}: CommandPaletteProps) {
  const { setTheme, resolvedTheme } = useTheme();

  const run = (fn: () => void) => {
    onOpenChange(false);
    // Defer so the dialog closes before the action runs (smoother).
    setTimeout(fn, 10);
  };

  const grouped = React.useMemo(() => {
    const byGroup: Record<string, CommandAction[]> = {
      actions: [],
      navigate: [],
      settings: [],
    };
    actions.forEach((a, i) => {
      byGroup[a.group]?.push({ ...a, id: a.id ?? `a-${i}` });
    });
    return byGroup;
  }, [actions]);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command palette"
      description="Search actions and jump to anything."
      className="max-w-xl"
    >
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        {grouped.actions.length > 0 && (
          <CommandGroup heading="Actions">
            {grouped.actions.map((a) => (
              <CommandItem
                key={a.id}
                value={`${a.label} ${a.keywords ?? ""}`}
                onSelect={() => run(a.onSelect)}
              >
                <a.icon className="text-muted-foreground" />
                <span>{a.label}</span>
                {a.shortcut && <CommandShortcut>{a.shortcut}</CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {grouped.navigate.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Go to">
              {grouped.navigate.map((a) => (
                <CommandItem
                  key={a.id}
                  value={`${a.label} ${a.keywords ?? ""}`}
                  onSelect={() => run(a.onSelect)}
                >
                  <a.icon className="text-muted-foreground" />
                  <span>{a.label}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />
        <CommandGroup heading="Settings">
          <CommandItem
            value="toggle theme light dark mode"
            onSelect={() => run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark"))}
          >
            {resolvedTheme === "dark" ? (
              <Sun className="text-muted-foreground" />
            ) : (
              <Moon className="text-muted-foreground" />
            )}
            <span>Toggle theme</span>
            <CommandShortcut>⌘J</CommandShortcut>
          </CommandItem>
          {grouped.settings.map((a) => (
            <CommandItem
              key={a.id}
              value={`${a.label} ${a.keywords ?? ""}`}
              onSelect={() => run(a.onSelect)}
            >
              <a.icon className="text-muted-foreground" />
              <span>{a.label}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}

/** A small button that opens the palette + registers the ⌘K shortcut. */
export function useCommandPalette() {
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  return { open, setOpen };
}

export const CommandIcons = {
  Feather,
  FolderKanban,
  Sparkles,
  LogOut,
  LayoutGrid,
  Plus,
};
