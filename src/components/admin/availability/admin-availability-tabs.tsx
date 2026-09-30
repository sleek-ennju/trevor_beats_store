"use client";

import { CalendarDays, Clock } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type Tab = "dates" | "slots";

type Props = {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
};

export function AdminAvailabilityTabs({ activeTab, onChange }: Props) {
  return (
    <div className="inline-flex rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-1">
      <button
        type="button"
        onClick={() => onChange("dates")}
        className={cn(
          "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
          activeTab === "dates"
            ? "bg-primary text-white"
            : "text-slate-500 dark:text-white/50 hover:text-primary"
        )}
      >
        <CalendarDays className="h-4 w-4" />
        Blocked Dates
      </button>

      <button
        type="button"
        onClick={() => onChange("slots")}
        className={cn(
          "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors",
          activeTab === "slots"
            ? "bg-primary text-white"
            : "text-slate-500 dark:text-white/50 hover:text-primary"
        )}
      >
        <Clock className="h-4 w-4" />
        Time Slots
      </button>
    </div>
  );
}
