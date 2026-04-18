"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type LanguageSwitchProps = {
  className?: string;
  compact?: boolean;
};

export function LanguageSwitch({
  className,
  compact = false,
}: LanguageSwitchProps) {
  return (
    <button
      type="button"
      aria-label="Change language"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-card text-foreground transition-colors hover:bg-muted",
        compact ? "h-10 px-3 text-sm font-medium" : "h-12 px-4 text-base font-medium",
        className
      )}
    >
      <span>EN</span>
      <ChevronDown className="h-4 w-4" />
    </button>
  );
}