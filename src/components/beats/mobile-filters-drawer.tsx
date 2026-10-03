"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";

import type { Filters } from "@/types/search";
import { cn } from "@/lib/utils/utils";

type MobileFiltersDrawerProps = {
  open: boolean;
  onClose: () => void;
  filters: Filters;
  onChange: (filters: Filters) => void;
};

type FilterKey = keyof Filters;

type Option<T extends string> = {
  labelKey: string;
  value: T;
};

const genreOptions: Option<string>[] = [
  { labelKey: "genres.trap", value: "trap" },
  { labelKey: "genres.drill", value: "drill" },
  { labelKey: "genres.afro", value: "afrobeat" },
  { labelKey: "genres.hipHop", value: "hip-hop" },
  { labelKey: "genres.rnb", value: "rnb" },
  { labelKey: "genres.dancehall", value: "dancehall" },
];

const moodOptions: Option<string>[] = [
  { labelKey: "moods.dark", value: "dark" },
  { labelKey: "moods.melodic", value: "melodic" },
  { labelKey: "moods.aggressive", value: "aggressive" },
  { labelKey: "moods.chill", value: "chill" },
  { labelKey: "moods.emotional", value: "emotional" },
];

const tempoOptions: Option<string>[] = [
  { labelKey: "tempo.under120", value: "under-120" },
  { labelKey: "tempo.between120And140", value: "120-140" },
  { labelKey: "tempo.above140", value: "140-plus" },
];

const priceOptions: Option<string>[] = [
  { labelKey: "price.under30", value: "under-30" },
  { labelKey: "price.between30And50", value: "30-50" },
  { labelKey: "price.above50", value: "50-plus" },
];

const sortOptions: Option<string>[] = [
  { labelKey: "sort.newest", value: "newest" },
  { labelKey: "sort.oldest", value: "oldest" },
  { labelKey: "sort.priceLow", value: "price-low" },
  { labelKey: "sort.priceHigh", value: "price-high" },
];

const groups: Array<{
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

export function MobileFiltersDrawer({
  open,
  onClose,
  filters,
  onChange,
}: MobileFiltersDrawerProps) {
  const t = useTranslations("BeatFilters");

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const updateFilter = <K extends FilterKey>(
    key: K,
    value: Filters[K] | undefined
  ) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const clearAll = () => {
    onChange({});
  };

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label={t("closeFiltersOverlay")}
            className="fixed inset-0 z-79 bg-black/55 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            aria-label={t("mobileFilters")}
            className={cn(
              "fixed inset-x-0 bottom-0 z-80 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-border bg-background px-5 pb-8 pt-5 md:hidden"
            )}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                {t("filters")}
              </h2>

              <button
                type="button"
                onClick={onClose}
                aria-label={t("closeFilters")}
                className="inline-flex h-10 w-10 items-center justify-center text-foreground"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {groups.map((group) => (
                <div key={group.key}>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {t(group.labelKey)}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.options.map((option) => {
                      const isSelected = filters[group.key] === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            updateFilter(
                              group.key,
                              isSelected
                                ? undefined
                                : (option.value as Filters[typeof group.key])
                            )
                          }
                          className={cn(
                            "rounded-full border px-3 py-2 text-sm transition-colors",
                            isSelected
                              ? "border-primary bg-primary text-white"
                              : "border-border bg-card text-foreground hover:bg-muted"
                          )}
                        >
                          {t(option.labelKey)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={clearAll}
                className="flex-1 rounded-lg border border-border bg-card px-4 py-3 font-medium text-foreground transition-colors hover:bg-muted"
              >
                {t("clearAll")}
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-primary px-4 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
              >
                {t("applyFilters")}
              </button>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
