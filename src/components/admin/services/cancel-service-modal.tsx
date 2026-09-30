"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, Loader2, X } from "lucide-react";

type CancelServiceModalProps = {
  open: boolean;
  serviceLabel: string;
  reason: string;
  loading: boolean;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function CancelServiceModal({
  open,
  serviceLabel,
  reason,
  loading,
  onReasonChange,
  onClose,
  onConfirm,
}: CancelServiceModalProps) {
  const portalRoot = typeof document !== "undefined" ? document.body : null;

  if (!portalRoot) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 z-9998 bg-black/75 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-1/2 top-1/2 z-9999 w-[92%] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-4xl border border-yellow-500/20 bg-white/95 dark:bg-[#07100b]/95 shadow-2xl backdrop-blur-2xl"
          >
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-white/60 hover:text-slate-950 dark:hover:text-white disabled:pointer-events-none disabled:opacity-50"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="px-5 pb-5 pt-6">
              <div className="text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-yellow-500/15 text-amber-700 dark:text-yellow-300">
                  <Ban className="h-5 w-5" />
                </div>

                <h2 className="mt-3 font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  Cancel Service
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
                  The customer will receive an email notification.
                </p>

                <div className="mt-4 inline-flex max-w-full rounded-full border border-yellow-500/15 bg-yellow-500/8 px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-yellow-300">
                  <span className="truncate">{serviceLabel}</span>
                </div>
              </div>

              <div className="mt-5">
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-white/70">
                  Reason
                </label>

                <textarea
                  value={reason}
                  disabled={loading}
                  onChange={(event) => onReasonChange(event.target.value)}
                  rows={3}
                  placeholder="Why are you cancelling this service?"
                  className="w-full resize-none rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 px-4 py-3 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/25 focus:border-yellow-500/40"
                />
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onClose}
                  className="h-11 flex-1 rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-sm font-medium text-slate-700 dark:text-white/70 transition-colors hover:text-slate-950 dark:hover:text-white"
                >
                  Keep Service
                </button>

                <button
                  type="button"
                  disabled={loading || !reason.trim()}
                  onClick={() => void onConfirm()}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-yellow-500 text-sm font-semibold text-black transition-colors hover:bg-yellow-400 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <Ban className="h-4 w-4" />
                      Cancel Service
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    portalRoot
  );
}