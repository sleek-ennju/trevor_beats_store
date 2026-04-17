"use client";

import { motion, useReducedMotion } from "framer-motion";

const bars = [0, 1, 2, 3, 4];

type SiteLoaderProps = {
  label?: string;
};

export function SiteLoader({
  label = "Loading Trevor Beats",
}: SiteLoaderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="fixed inset-0 z-100 flex min-h-screen items-center justify-center bg-background"
    >
      <div className="flex flex-col items-center gap-6 text-center">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative flex h-24 w-24 items-center justify-center rounded-full border border-primary/25 bg-card"
          style={{ boxShadow: "var(--shadow-glow-md)" }}
        >
          <motion.div
            animate={reduceMotion ? undefined : { rotate: 360 }}
            transition={
              reduceMotion
                ? undefined
                : {
                    repeat: Infinity,
                    duration: 3.2,
                    ease: "linear",
                  }
            }
            className="absolute inset-0 rounded-full border border-transparent border-t-primary border-r-primary/50"
          />

          <div className="flex items-end gap-1.5">
            {bars.map((bar) => (
              <motion.span
                key={bar}
                className="block w-1.5 rounded-full bg-primary"
                initial={reduceMotion ? false : { height: 10, opacity: 0.65 }}
                animate={
                  reduceMotion
                    ? { height: 18, opacity: 1 }
                    : {
                        height: [10, 24, 14, 28, 12],
                        opacity: [0.55, 1, 0.7, 1, 0.65],
                      }
                }
                transition={{
                  repeat: reduceMotion ? 0 : Infinity,
                  duration: 1,
                  delay: bar * 0.08,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        </motion.div>

        <div className="space-y-2">
          <p className="font-heading text-xl font-semibold text-foreground">
            Trevor Beats
          </p>
          <p className="text-body-sm text-muted-foreground">
            Preparing your next hit
          </p>
        </div>

        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}