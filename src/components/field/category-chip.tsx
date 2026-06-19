"use client";

import * as React from "react";
import { CATEGORIES, type Category, type CategoryMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategoryChipProps {
  category: Category;
  selected?: boolean;
  onSelect?: (cat: Category) => void;
  size?: "sm" | "md";
  className?: string;
  asButton?: boolean;
}

export function CategoryChip({
  category,
  selected,
  onSelect,
  size = "md",
  className,
  asButton = true,
}: CategoryChipProps) {
  const meta: CategoryMeta | undefined =
    CATEGORIES.find((c) => c.id === category);
  if (!meta) return null;

  const Comp: React.ElementType = asButton ? "button" : "span";

  return (
    <Comp
      type={asButton ? "button" : undefined}
      onClick={asButton ? () => onSelect?.(category) : undefined}
      aria-pressed={asButton ? selected : undefined}
      data-category={category}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border transition-all duration-200",
        "font-mono uppercase tracking-wide",
        size === "sm"
          ? "px-2 py-0.5 text-[10px]"
          : "px-2.5 py-1 text-[11px]",
        selected
          ? "border-transparent shadow-sm"
          : "border-border bg-card/60 text-muted-foreground hover:border-foreground/30 hover:text-foreground",
        asButton && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        className
      )}
      style={
        selected
          ? {
              backgroundColor: `var(--color-${meta.colorVar})`,
              color: meta.light ? "var(--color-foreground)" : "var(--color-primary-foreground)",
            }
          : { color: `var(--color-${meta.colorVar})` }
      }
    >
      <span
        aria-hidden
        className="text-[0.9em] leading-none"
        style={{ color: selected ? "currentColor" : `var(--color-${meta.colorVar})` }}
      >
        {meta.glyph}
      </span>
      {meta.label}
    </Comp>
  );
}

/** A row of selectable category chips. */
export function CategoryPicker({
  value,
  onChange,
  size = "md",
  className,
}: {
  value: Category;
  onChange: (cat: Category) => void;
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap gap-1.5", className)}>
      {CATEGORIES.map((c) => (
        <CategoryChip
          key={c.id}
          category={c.id}
          selected={value === c.id}
          onSelect={onChange}
          size={size}
        />
      ))}
    </div>
  );
}
