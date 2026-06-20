"use client";

import * as React from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  /** Current search text. */
  value: string;
  /** Called on every keystroke. */
  onChange: (v: string) => void;
  /** Optional live result count, shown as "N matches" while searching. */
  resultCount?: number;
  className?: string;
}

/**
 * Glass-styled real-time search field. ⌘F (or Ctrl+F) anywhere on the page
 * focuses the input; a `kbd` hint shows the shortcut when the field is empty,
 * and switches to a result-count readout once the user starts typing.
 */
export function SearchBar({
  value,
  onChange,
  resultCount,
  className,
}: SearchBarProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);

  // ⌘F / Ctrl+F focuses the search bar and suppresses the browser's
  // find-in-page. We deliberately don't hijack it when a modifier beyond
  // meta/ctrl is held (so ⌘Shift+F, ⌘Alt+F, etc. pass through).
  React.useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (
        (e.metaKey || e.ctrlKey) &&
        !e.shiftKey &&
        !e.altKey &&
        e.key.toLowerCase() === "f"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const hasText = value.length > 0;
  const countLabel = React.useMemo(() => {
    if (resultCount === undefined) return null;
    if (resultCount === 1) return "1 match";
    return `${resultCount} matches`;
  }, [resultCount]);

  return (
    <div
      className={cn(
        "group flex items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-2 backdrop-blur-sm transition-colors focus-within:border-primary/40",
        className
      )}
    >
      <Search
        className={cn(
          "h-4 w-4 shrink-0 transition-colors",
          hasText ? "text-primary" : "text-muted-foreground"
        )}
      />
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search entries"
        placeholder="Search entries…"
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
      />

      {/* right-side affordance: kbd hint, result count, or clear button */}
      {hasText ? (
        <>
          {countLabel && (
            <span
              aria-live="polite"
              className="hidden shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:inline"
            >
              {countLabel}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              onChange("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </>
      ) : (
        <kbd className="shrink-0 rounded border border-border bg-background/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground/70">
          ⌘F
        </kbd>
      )}
    </div>
  );
}
