"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Clock3, Search, X } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils/utils";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useSearchHistory } from "@/hooks/use-search-history";

type SearchSuggestion = {
  id: string;
  label: string;
  type: "history" | "suggestion";
};

type SearchBarProps = {
  suggestions?: string[];
  onSearch: (value: string) => void;
};

export function SearchBar({ suggestions = [], onSearch }: SearchBarProps) {
  const t = useTranslations("SearchBar");

  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);

  const debouncedQuery = useDebouncedValue(query, 250);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  const { history, addItem, removeItem, clearAll } = useSearchHistory();

  const filteredSuggestions = useMemo<SearchSuggestion[]>(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();

    const historyMatches: SearchSuggestion[] = history
      .filter((item) =>
        normalizedQuery
          ? item.value.toLowerCase().includes(normalizedQuery)
          : true
      )
      .map((item) => ({
        id: `history-${item.timestamp}`,
        label: item.value,
        type: "history",
      }));

    const suggestionMatches: SearchSuggestion[] = suggestions
      .filter((item) =>
        normalizedQuery ? item.toLowerCase().includes(normalizedQuery) : false
      )
      .filter(
        (item) =>
          !historyMatches.some(
            (historyItem) =>
              historyItem.label.toLowerCase() === item.toLowerCase()
          )
      )
      .slice(0, 5)
      .map((item, index) => ({
        id: `suggestion-${index}-${item}`,
        label: item,
        type: "suggestion",
      }));

    return [...historyMatches, ...suggestionMatches].slice(0, 8);
  }, [debouncedQuery, history, suggestions]);

  const safeActiveIndex =
    activeIndex >= filteredSuggestions.length ? -1 : activeIndex;

  useEffect(() => {
    if (safeActiveIndex < 0) return;

    const activeElement = itemRefs.current[safeActiveIndex];

    activeElement?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [safeActiveIndex]);

  const runSearch = (value: string) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) return;

    addItem(trimmedValue);
    onSearch(trimmedValue);
    setQuery(trimmedValue);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!filteredSuggestions.length) {
      if (event.key === "Enter") {
        event.preventDefault();
        runSearch(query);
      }

      if (event.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }

      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        prev < filteredSuggestions.length - 1 ? prev + 1 : 0
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : filteredSuggestions.length - 1
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();

      if (safeActiveIndex >= 0 && filteredSuggestions[safeActiveIndex]) {
        runSearch(filteredSuggestions[safeActiveIndex].label);
        return;
      }

      runSearch(query);
      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setActiveIndex(-1);
    setIsOpen(true);
  };

  const handleSuggestionClick = (value: string) => {
    runSearch(value);
  };

  return (
    <div ref={rootRef} className="relative">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="beats-search" className="sr-only">
            {t("searchLabel")}
          </label>

          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

          <input
            id="beats-search"
            ref={inputRef}
            value={query}
            onChange={(event) => handleInputChange(event.target.value)}
            onFocus={() => setIsOpen(true)}
            onBlur={() => {
              window.setTimeout(() => {
                setIsOpen(false);
              }, 120);
            }}
            onKeyDown={handleKeyDown}
            placeholder={t("placeholder")}
            className={cn(
              "h-12 w-full rounded-lg border border-border bg-card pl-11 pr-4 text-foreground outline-none transition-colors",
              "placeholder:text-muted-foreground",
              "focus:border-primary/40 focus:ring-2 focus:ring-primary/15"
            )}
          />
        </div>

        <button
          type="button"
          onClick={() => runSearch(query)}
          className="h-12 rounded-lg bg-primary px-6 font-medium text-white transition-colors hover:bg-primary-hover"
        >
          {t("search")}
        </button>
      </div>

      {isOpen && filteredSuggestions.length > 0 && (
        <div className="absolute z-50 mt-2 max-h-80 w-full overflow-auto rounded-lg border border-border bg-card shadow-lg">
          <div className="p-2">
            {filteredSuggestions.map((item, index) => {
              const isActive = index === safeActiveIndex;

              return (
                <div
                  key={item.id}
                  ref={(element) => {
                    itemRefs.current[index] = element;
                  }}
                  className="relative"
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-search-suggestion"
                      className="absolute inset-0 rounded-md bg-muted"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                        mass: 0.7,
                      }}
                    />
                  )}

                  <div className="relative flex items-center justify-between px-3 py-2">
                    <button
                      type="button"
                      onMouseDown={(event) => {
                        event.preventDefault();
                      }}
                      onClick={() => handleSuggestionClick(item.label)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      {item.type === "history" ? (
                        <Clock3 className="h-4 w-4 shrink-0 text-muted-foreground" />
                      ) : (
                        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                      )}

                      <span className="truncate text-sm text-foreground">
                        {item.label}
                      </span>
                    </button>

                    {item.type === "history" && (
                      <button
                        type="button"
                        onMouseDown={(event) => {
                          event.preventDefault();
                        }}
                        onClick={() => removeItem(item.label)}
                        aria-label={t("removeHistory", { item: item.label })}
                        className="ml-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {history.length > 0 && (
            <div className="border-t border-border px-3 py-2">
              <button
                type="button"
                onMouseDown={(event) => {
                  event.preventDefault();
                }}
                onClick={clearAll}
                className="text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("clearAll")}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}