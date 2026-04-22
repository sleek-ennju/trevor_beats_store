"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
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
  label: string;
  value: T;
};

const genreOptions: Option<string>[] = [
  { label: "Trap", value: "trap" },
  { label: "Drill", value: "drill" },
  { label: "Afro", value: "afro" },
  { label: "Hip-Hop", value: "hip-hop" },
  { label: "R&B", value: "rnb" },
  { label: "Dancehall", value: "dancehall" },
];

const moodOptions: Option<string>[] = [
  { label: "Dark", value: "dark" },
  { label: "Melodic", value: "melodic" },
  { label: "Aggressive", value: "aggressive" },
  { label: "Chill", value: "chill" },
  { label: "Emotional", value: "emotional" },
];

const tempoOptions: Option<string>[] = [
  { label: "Under 120 BPM", value: "under-120" },
  { label: "120–140 BPM", value: "120-140" },
  { label: "140+ BPM", value: "140-plus" },
];

const priceOptions: Option<string>[] = [
  { label: "Under $30", value: "under-30" },
  { label: "$30–$50", value: "30-50" },
  { label: "$50+", value: "50-plus" },
];

const sortOptions: Option<string>[] = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
];

const groups: Array<{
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

export function MobileFiltersDrawer({
  open,
  onClose,
  filters,
  onChange,
}: MobileFiltersDrawerProps) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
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
            aria-label="Close filters overlay"
            className="fixed inset-0 z-79 bg-black/55 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            aria-label="Mobile filters"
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
                Filters
              </h2>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close filters"
                className="inline-flex h-10 w-10 items-center justify-center text-foreground"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {groups.map((group) => (
                <div key={group.key}>
                  <h3 className=" text-sm font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    {group.label}
                  </h3>

                  <div className="flex flex-wrap gap-2 mt-3">
                    {group.options.map((option) => {
                      const isSelected = filters[group.key] === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            updateFilter(
                              group.key,
                              isSelected ? undefined : (option.value as Filters[typeof group.key])
                            )
                          }
                          className={cn(
                            "rounded-full border px-3 py-2 text-sm transition-colors",
                            isSelected
                              ? "border-primary bg-primary text-white"
                              : "border-border bg-card text-foreground hover:bg-muted"
                          )}
                        >
                          {option.label}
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
                Clear all
              </button>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-lg bg-primary px-4 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
              >
                Apply filters
              </button>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}