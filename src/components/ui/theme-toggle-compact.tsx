"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/utils";

function useHasHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

type ThemeToggleCompactProps = {
  className?: string;
};

export function ThemeToggleCompact({
  className,
}: ThemeToggleCompactProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const hasHydrated = useHasHydrated();

  if (!hasHydrated) {
    return (
      <div
        className={cn(
          "inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card",
          className
        )}
        aria-hidden="true"
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-card text-foreground",
        "transition-colors duration-200 hover:border-primary/50 hover:bg-muted",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <motion.span
        key={isDark ? "moon" : "sun"}
        initial={{ opacity: 0, scale: 0.8, rotate: -20 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.18 }}
        className="flex items-center justify-center"
      >
        {isDark ? (
          <Moon className="h-5 w-5 text-primary" strokeWidth={2.1} />
        ) : (
          <Sun className="h-5 w-5 text-primary" strokeWidth={2.1} />
        )}
      </motion.span>
    </button>
  );
}