"use client";

import type { Filters } from "@/types/search";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type ActiveFilterChipsProps = {
  query: string;
  filters: Filters;
  onClearQuery: () => void;
  onRemoveFilter: <K extends keyof Filters>(key: K) => void;
  onClearAll: () => void;
};

const labelMap: Record<keyof Filters, string> = {
  genre: "Genre",
  price: "Price",
  tempo: "Tempo",
  mood: "Mood",
  sort: "Sort",
};

export function ActiveFilterChips({
  query,
  filters,
  onClearQuery,
  onRemoveFilter,
  onClearAll,
}: ActiveFilterChipsProps) {
  const activeFilterEntries = Object.entries(filters).filter(
    ([, value]) => Boolean(value)
  ) as Array<[keyof Filters, string]>;

  const hasAnything = Boolean(query.trim()) || activeFilterEntries.length > 0;

  if (!hasAnything) {
    return null;
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      {query.trim() && (
        <button
          type="button"
          onClick={onClearQuery}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm",
            "text-foreground transition-colors hover:bg-muted"
          )}
        >
          <span className="text-muted-foreground">Keyword:</span>
          <span>{query}</span>
          <X className="h-4 w-4" />
        </button>
      )}

      {activeFilterEntries.map(([key, value]) => (
        <button
          key={key}
          type="button"
          onClick={() => onRemoveFilter(key)}
          className={cn(
            "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm",
            "text-foreground transition-colors hover:bg-muted"
          )}
        >
          <span className="text-muted-foreground">{labelMap[key]}:</span>
          <span>{value}</span>
          <X className="h-4 w-4" />
        </button>
      ))}

      <button
        type="button"
        onClick={onClearAll}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        Clear all
      </button>
    </div>
  );
}