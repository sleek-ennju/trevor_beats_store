"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/utils";

function useHasHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

type ThemeToggleProps = {
  className?: string;
};

export function ThemeToggle({ className }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const hasHydrated = useHasHydrated();

  if (!hasHydrated) {
    return (
      <div
        className={cn(
          "inline-flex h-11 w-23 items-center rounded-full border border-border bg-card px-1",
          className
        )}
        aria-hidden="true"
      >
        <div className="h-9 w-9 rounded-full bg-muted" />
      </div>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "group relative inline-flex h-9 w-23 items-center rounded-full border border-border cursor-pointer",
        "bg-card px-1 transition-colors duration-300",
        "hover:border-primary/50 hover:shadow-(--shadow-glow-sm)",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <motion.div
        layout
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        className={cn(
          "absolute top-1 flex h-9 w-9 items-center justify-center rounded-full",
          "bg-primary text-primary-foreground shadow-(--shadow-glow-sm)",
          isDark ? "left-1" : "left-[calc(100%-2.5rem)]"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ opacity: 0, scale: 0.7, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.7, rotate: 20 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-center"
          >
            {isDark ? (
              <Moon className="h-4 w-4" strokeWidth={2.2} />
            ) : (
              <Sun className="h-4 w-4" strokeWidth={2.2} />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.div>

      <div className="grid w-full grid-cols-2 text-xs font-medium">
        <span
          className={cn(
            "pl-3 text-left transition-colors duration-300",
            isDark ? "text-primary" : "text-muted-foreground"
          )}
        >
          Dark
        </span>
        <span
          className={cn(
            "pr-3 text-right transition-colors duration-300",
            !isDark ? "text-primary" : "text-muted-foreground"
          )}
        >
          Light
        </span>
      </div>
    </button>
  );
}