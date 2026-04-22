"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import type {
  Filters,
  GenreFilter,
  MoodFilter,
  PriceFilter,
  SortOption,
  TempoFilter,
} from "@/types/search";

type FilterBarProps = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

type FilterKey = keyof Filters;

type Option<T extends string> = {
  label: string;
  value: T;
};

const genreOptions: Option<GenreFilter>[] = [
  { label: "Trap", value: "trap" },
  { label: "Drill", value: "drill" },
  { label: "Afro", value: "afro" },
  { label: "Hip-Hop", value: "hip-hop" },
  { label: "R&B", value: "rnb" },
  { label: "Dancehall", value: "dancehall" },
];

const moodOptions: Option<MoodFilter>[] = [
  { label: "Dark", value: "dark" },
  { label: "Melodic", value: "melodic" },
  { label: "Aggressive", value: "aggressive" },
  { label: "Chill", value: "chill" },
  { label: "Emotional", value: "emotional" },
];

const tempoOptions: Option<TempoFilter>[] = [
  { label: "Under 120 BPM", value: "under-120" },
  { label: "120–140 BPM", value: "120-140" },
  { label: "140+ BPM", value: "140-plus" },
];

const priceOptions: Option<PriceFilter>[] = [
  { label: "Under $30", value: "under-30" },
  { label: "$30–$50", value: "30-50" },
  { label: "$50+", value: "50-plus" },
];

const sortOptions: Option<SortOption>[] = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
];

const filterConfig: Array<{
  key: FilterKey;
  label: string;
  options: Option<string>[];
}> = [
  { key: "genre", label: "Genre", options: genreOptions },
  { key: "price", label: "Price", options: priceOptions },
  { key: "tempo", label: "Tempo BPM", options: tempoOptions },
  { key: "mood", label: "Mood", options: moodOptions },
  { key: "sort", label: "Added", options: sortOptions },
];

export function FilterBar({
  filters,
  onChange,
}: FilterBarProps) {
  const [openKey, setOpenKey] = useState<FilterKey | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current) return;

      if (!rootRef.current.contains(event.target as Node)) {
        setOpenKey(null);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, []);

  const updateFilter = <K extends FilterKey>(
    key: K,
    value: Filters[K] | undefined
  ) => {
    onChange({
      ...filters,
      [key]: value,
    });
    setOpenKey(null);
  };

  return (
    <div ref={rootRef} className="mt-4 flex flex-wrap gap-5">
      {filterConfig.map((item) => {
        const isOpen = openKey === item.key;
        const selectedValue = filters[item.key];

        return (
          <div key={item.key} className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenKey((prev) => (prev === item.key ? null : item.key))
              }
              className={cn(
                "inline-flex items-center gap-1 text-sm font-medium transition-colors",
                selectedValue
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>
                {selectedValue
                  ? item.options.find((option) => option.value === selectedValue)
                      ?.label ?? item.label
                  : item.label}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform duration-200",
                  isOpen && "rotate-180"
                )}
              />
            </button>

            {isOpen && (
              <div className="absolute left-0 z-40 mt-2 min-w-52 overflow-hidden rounded-lg border border-border bg-card shadow-lg">
                <div className="p-2">
                  {selectedValue && (
                    <button
                      type="button"
                      onClick={() => updateFilter(item.key, undefined)}
                      className="flex w-full rounded-md px-3 py-2 text-left text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      Clear
                    </button>
                  )}

                  {item.options.map((option) => {
                    const isSelected = selectedValue === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          updateFilter(
                            item.key,
                            option.value as Filters[typeof item.key]
                          )
                        }
                        className={cn(
                          "flex w-full rounded-md px-3 py-2 text-left text-sm transition-colors",
                          isSelected
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}