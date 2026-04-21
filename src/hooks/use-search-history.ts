"use client";

import { useCallback, useState } from "react";
import type { SearchHistoryItem } from "@/types/search";

const STORAGE_KEY = "beat_search_history";
const MAX_HISTORY_ITEMS = 6;

function readStoredHistory(): SearchHistoryItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isSearchHistoryItem).slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function isSearchHistoryItem(value: unknown): value is SearchHistoryItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.value === "string" &&
    typeof record.timestamp === "number"
  );
}

function writeStoredHistory(items: SearchHistoryItem[]): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryItem[]>(readStoredHistory);

  const saveHistory = useCallback((items: SearchHistoryItem[]) => {
    setHistory(items);
    writeStoredHistory(items);
  }, []);

  const addItem = useCallback(
    (value: string) => {
      const trimmedValue = value.trim();

      if (!trimmedValue) {
        return;
      }

      const newItem: SearchHistoryItem = {
        value: trimmedValue,
        timestamp: Date.now(),
      };

      const filtered = history.filter(
        (item) => item.value.toLowerCase() !== trimmedValue.toLowerCase()
      );

      const updated = [newItem, ...filtered].slice(0, MAX_HISTORY_ITEMS);

      saveHistory(updated);
    },
    [history, saveHistory]
  );

  const removeItem = useCallback(
    (value: string) => {
      const updated = history.filter((item) => item.value !== value);
      saveHistory(updated);
    },
    [history, saveHistory]
  );

  const clearAll = useCallback(() => {
    saveHistory([]);
  }, [saveHistory]);

  return {
    history,
    addItem,
    removeItem,
    clearAll,
  };
}