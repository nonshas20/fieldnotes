"use client";

import * as React from "react";
import { Link as LinkIcon, Plus, X } from "lucide-react";
import { linkLabel } from "@/lib/types";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// LinkChips
// ---------------------------------------------------------------------------

interface LinkChipsProps {
  /** Array of URLs to render. */
  links: string[];
  /** Called with the URL to remove when the chip's X is clicked. */
  onRemove?: (url: string) => void;
  /** When true, each chip shows an X button. */
  editable?: boolean;
  className?: string;
}

/**
 * Render a list of URLs as compact clickable chips. Each chip shows a Link
 * icon + a truncated label derived from the URL path (see `linkLabel`) and
 * opens in a new tab. When `editable`, an inline X lets the caller remove a
 * link without leaving the chip.
 */
export function LinkChips({
  links,
  onRemove,
  editable = false,
  className,
}: LinkChipsProps) {
  if (links.length === 0) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {links.map((url) => (
        <span
          key={url}
          className="group/chip inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/40 py-0.5 pl-2 pr-1.5 font-mono text-[10px] max-w-[200px]"
        >
          <LinkIcon className="h-3 w-3 shrink-0 text-muted-foreground" />
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            title={url}
            className="truncate text-foreground/80 transition-colors hover:text-primary"
          >
            {linkLabel(url)}
          </a>
          {editable && onRemove && (
            <button
              type="button"
              onClick={() => onRemove(url)}
              aria-label={`Remove ${url}`}
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// LinkInput
// ---------------------------------------------------------------------------

interface LinkInputProps {
  /** Called with a normalized, validated URL when the user submits one. */
  onAdd: (url: string) => void;
  className?: string;
}

/**
 * Inline "add a link" affordance: a text input + Plus button. URLs without a
 * scheme are auto-prefixed with `https://`; invalid URLs are silently
 * ignored. Pressing Enter or clicking the button submits.
 */
export function LinkInput({ onAdd, className }: LinkInputProps) {
  const [value, setValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  const submit = React.useCallback(() => {
    const raw = value.trim();
    if (!raw) return;
    // Auto-prefix https:// when the user typed a bare domain or path.
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      // `new URL` throws on invalid input — that's our validation.
      const normalized = new URL(candidate).toString();
      onAdd(normalized);
      setValue("");
      inputRef.current?.focus();
    } catch {
      // Ignore malformed input; keep the text so the user can fix it.
      inputRef.current?.focus();
    }
  }, [value, onAdd]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 rounded-full border border-border bg-card/40 pl-3 pr-1 py-1 focus-within:border-primary/40 transition-colors",
        className
      )}
    >
      <LinkIcon className="h-3 w-3 shrink-0 text-muted-foreground" />
      <input
        ref={inputRef}
        type="url"
        inputMode="url"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Add a link…"
        aria-label="Add a link"
        className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
      />
      <button
        type="button"
        onClick={submit}
        disabled={!value.trim()}
        aria-label="Add link"
        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-all hover:brightness-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Plus className="h-3 w-3" />
      </button>
    </div>
  );
}
