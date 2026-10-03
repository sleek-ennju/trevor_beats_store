"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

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
  labelKey: string;
  value: T;
};

const genreOptions: Option<GenreFilter>[] = [
  { labelKey: "genres.trap", value: "trap" },
  { labelKey: "genres.drill", value: "drill" },
  { labelKey: "genres.afro", value: "afrobeat" },
  { labelKey: "genres.hipHop", value: "hip-hop" },
  { labelKey: "genres.rnb", value: "rnb" },
  { labelKey: "genres.dancehall", value: "dancehall" },
];

const moodOptions: Option<MoodFilter>[] = [
  { labelKey: "moods.dark", value: "dark" },
  { labelKey: "moods.melodic", value: "melodic" },
  { labelKey: "moods.aggressive", value: "aggressive" },
  { labelKey: "moods.chill", value: "chill" },
  { labelKey: "moods.emotional", value: "emotional" },
];

const tempoOptions: Option<TempoFilter>[] = [
  { labelKey: "tempo.under120", value: "under-120" },
  { labelKey: "tempo.between120And140", value: "120-140" },
  { labelKey: "tempo.above140", value: "140-plus" },
];

const priceOptions: Option<PriceFilter>[] = [
  { labelKey: "price.under30", value: "under-30" },
  { labelKey: "price.between30And50", value: "30-50" },
  { labelKey: "price.above50", value: "50-plus" },
];

const sortOptions: Option<SortOption>[] = [
  { labelKey: "sort.newest", value: "newest" },
  { labelKey: "sort.oldest", value: "oldest" },
  { labelKey: "sort.priceLow", value: "price-low" },
  { labelKey: "sort.priceHigh", value: "price-high" },
];

const filterConfig: Array<{
  key: FilterKey;
  labelKey: string;
  options: Option<string>[];
}> = [
  { key: "genre", labelKey: "labels.genre", options: genreOptions },
  { key: "price", labelKey: "labels.price", options: priceOptions },
  { key: "tempo", labelKey: "labels.tempo", options: tempoOptions },
  { key: "mood", labelKey: "labels.mood", options: moodOptions },
  { key: "sort", labelKey: "labels.added", options: sortOptions },
];

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const t = useTranslations("BeatFilters");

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

        const selectedOption = item.options.find(
          (option) => option.value === selectedValue
        );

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
                {selectedOption
                  ? t(selectedOption.labelKey)
                  : t(item.labelKey)}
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
                      {t("clear")}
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
                        {t(option.labelKey)}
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
