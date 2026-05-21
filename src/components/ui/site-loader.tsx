"use client";

import { motion, useReducedMotion } from "framer-motion";

type SiteLoaderProps = {
  label?: string;
};

const doveMask = "url('/essentials/trevor-dove-loader.png')";

export function SiteLoader({
  label = "Loading Trevor Beats",
}: SiteLoaderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="fixed inset-0 z-100 flex min-h-screen items-center justify-center bg-[#050706]"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="relative h-28 w-28"
      >
        <div
          className="absolute inset-0 bg-white/70"
          style={{
            WebkitMaskImage: doveMask,
            maskImage: doveMask,
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            WebkitMaskSize: "contain",
            maskSize: "contain",
          }}
        />

        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              WebkitMaskImage: doveMask,
              maskImage: doveMask,
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
              WebkitMaskSize: "contain",
              maskSize: "contain",
              background:
                "linear-gradient(110deg, transparent 0%, rgba(255,255,255,0.18) 35%, rgba(255,255,255,1) 50%, rgba(255,255,255,0.22) 65%, transparent 100%)",
              backgroundSize: "220% 100%",
            }}
            animate={{
              backgroundPosition: ["140% 0%", "-120% 0%"],
            }}
            transition={{
              duration: 1.45,
              repeat: Infinity,
              ease: "easeInOut",
              repeatDelay: 0.15,
            }}
          />
        )}
      </motion.div>

      <span className="sr-only">{label}</span>
    </div>
  );
}