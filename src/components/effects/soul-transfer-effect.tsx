"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSoulTransferStore } from "@/store/soul-transfer-store";

export function SoulTransferEffect() {
  const triggerKey = useSoulTransferStore((state) => state.triggerKey);

  return (
    <AnimatePresence mode="popLayout">
      {triggerKey > 0 && (
        <motion.div
          key={triggerKey}
          className="pointer-events-none fixed left-1/2 top-[52%] z-95 h-5 w-5 rounded-full bg-primary"
          initial={{
            opacity: 0,
            scale: 0.5,
            x: "-50%",
            y: 0,
            boxShadow: "0 0 0px rgba(34,197,94,0)",
          }}
          animate={{
            opacity: [0, 1, 0.85, 0],
            scale: [0.5, 1.2, 0.9, 0.35],
            y: [0, 80, 180, 260],
            boxShadow: [
              "0 0 0px rgba(34,197,94,0)",
              "0 0 24px rgba(34,197,94,0.65)",
              "0 0 38px rgba(34,197,94,0.55)",
              "0 0 8px rgba(34,197,94,0)",
            ],
          }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.85,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <motion.span
            className="absolute inset-2.5 rounded-full border border-primary/40"
            initial={{ scale: 0.7, opacity: 0.6 }}
            animate={{ scale: 2.2, opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeOut" }}
          />

          <motion.span
            className="absolute left-1/2 top-full h-20 w-0.5 -translate-x-1/2 rounded-full bg-linear-to-b from-primary/70 to-transparent"
            initial={{ opacity: 0, scaleY: 0.3 }}
            animate={{ opacity: [0, 1, 0], scaleY: [0.3, 1, 0.4] }}
            transition={{ duration: 0.85 }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}