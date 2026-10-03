"use client";

import { useTranslations } from "next-intl";
import { X } from "lucide-react";

import type { Filters } from "@/types/search";
import { cn } from "@/lib/utils/utils";

type ActiveFilterChipsProps = {
  query: string;
  filters: Filters;
  onClearQuery: () => void;
  onRemoveFilter: <K extends keyof Filters>(key: K) => void;
  onClearAll: () => void;
};

const labelKeyMap: Record<keyof Filters, string> = {
  genre: "labels.genre",
  price: "labels.price",
  tempo: "labels.tempo",
  mood: "labels.mood",
  sort: "labels.sort",
};

const valueKeyMap: Partial<
  Record<keyof Filters, Record<string, string>>
> = {
  genre: {
    trap: "genres.trap",
    drill: "genres.drill",
    afrobeat: "genres.afro",
    "hip-hop": "genres.hipHop",
    rnb: "genres.rnb",
    dancehall: "genres.dancehall",
  },

  mood: {
    dark: "moods.dark",
    melodic: "moods.melodic",
    aggressive: "moods.aggressive",
    chill: "moods.chill",
    emotional: "moods.emotional",
  },

  tempo: {
    "under-120": "tempo.under120",
    "120-140": "tempo.between120And140",
    "140-plus": "tempo.above140",
  },

  price: {
    "under-30": "price.under30",
    "30-50": "price.between30And50",
    "50-plus": "price.above50",
  },

  sort: {
    newest: "sort.newest",
    oldest: "sort.oldest",
    "price-low": "sort.priceLow",
    "price-high": "sort.priceHigh",
  },
};

export function ActiveFilterChips({
  query,
  filters,
  onClearQuery,
  onRemoveFilter,
  onClearAll,
}: ActiveFilterChipsProps) {
  const t = useTranslations("BeatFilters");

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
          <span className="text-muted-foreground">
            {t("keyword")}:
          </span>

          <span>{query}</span>

          <X className="h-4 w-4" />
        </button>
      )}

      {activeFilterEntries.map(([key, value]) => {
        const translatedValueKey = valueKeyMap[key]?.[value];

        return (
          <button
            key={key}
            type="button"
            onClick={() => onRemoveFilter(key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm",
              "text-foreground transition-colors hover:bg-muted"
            )}
          >
            <span className="text-muted-foreground">
              {t(labelKeyMap[key])}:
            </span>

            <span>
              {translatedValueKey ? t(translatedValueKey) : value}
            </span>

            <X className="h-4 w-4" />
          </button>
        );
      })}

      <button
        type="button"
        onClick={onClearAll}
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        {t("clearAll")}
      </button>
    </div>
  );
}
