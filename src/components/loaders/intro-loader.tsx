"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogoMark } from "@/components/loaders/logo-mark";

type IntroLoaderProps = {
  isVisible: boolean;
};

export function IntroLoader({ isVisible }: IntroLoaderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      {isVisible ? (
        <motion.div
          key="intro-loader"
          className="fixed inset-0 z-200 flex min-h-screen items-center justify-center overflow-hidden bg-background"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1 }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scale: 1.01,
                  filter: "blur(8px)",
                }
          }
          transition={{ duration: 0.45, ease: "easeOut" }}
          role="status"
          aria-live="polite"
          aria-label="Loading Trevor Beats"
        >
          <div className="pointer-events-none absolute inset-0">
            <motion.div
              className="absolute left-1/2 top-1/2 h-120 w-120 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl"
              animate={
                reduceMotion
                  ? undefined
                  : {
                      scale: [1, 1.08, 1],
                      opacity: [0.24, 0.38, 0.24],
                    }
              }
              transition={{
                duration: 2.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          <div className="relative z-10 flex flex-col items-center gap-6 text-center">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
            >
              
              <div className="scale-105 md:scale-110">
                <LogoMark />
              </div>

            </motion.div>

            {/* <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.12 }}
              className="space-y-2"
            >
              <p className="font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Trevor Beats
              </p>
              <p className="text-body-sm text-muted-foreground md:text-base">
                Premium sound in motion
              </p>
            </motion.div> */}
          </div>

          <span className="sr-only">Loading Trevor Beats</span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}