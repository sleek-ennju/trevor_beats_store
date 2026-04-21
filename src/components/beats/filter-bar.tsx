"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import type { Filters } from "@/types/search";

type FilterBarProps = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

const filterItems: Array<{
  key: keyof Filters;
  label: string;
}> = [
  { key: "genre", label: "Genre" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price" },
  { key: "tempo", label: "Tempo BPM" },
  { key: "mood", label: "Mood" },
  { key: "sort", label: "Added" },
];

export function FilterBar({
  filters,
  onChange,
}: FilterBarProps) {
  return (
    <div className="mt-4 flex flex-wrap gap-5">
      {filterItems.map((item) => {
        const isActive = Boolean(filters[item.key]);

        return (
          <button
            key={item.key}
            type="button"
            className={cn(
              "inline-flex items-center gap-1 text-sm font-medium transition-colors",
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span>{item.label}</span>
            <ChevronDown className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}