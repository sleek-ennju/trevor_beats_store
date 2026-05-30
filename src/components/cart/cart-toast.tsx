"use client";

import { createPortal } from "react-dom";
import { CheckCircle2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { useCartToastStore } from "@/store/cart-toast-store";

export function CartToast() {
  const message = useCartToastStore((state) => state.message);
  const hideToast = useCartToastStore((state) => state.hideToast);

  if (typeof window === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ duration: 0.22 }}
          className="fixed bottom-44 left-1/2 z-100000 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-2xl border border-border bg-card px-4 py-3 shadow-lg md:bottom-24"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />

            <p className="flex-1 text-sm font-medium text-foreground">
              {message}
            </p>

            <button
              type="button"
              onClick={hideToast}
              aria-label="Close toast"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}