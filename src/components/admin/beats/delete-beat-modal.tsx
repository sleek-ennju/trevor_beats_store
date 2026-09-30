"use client";

import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Loader2, Trash2, X } from "lucide-react";

type DeleteBeatModalProps = {
  open: boolean;
  beatTitle: string;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function DeleteBeatModal({
  open,
  beatTitle,
  loading,
  onClose,
  onConfirm,
}: DeleteBeatModalProps) {
  const portalRoot =
    typeof document !== "undefined" ? document.body : null;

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
            aria-label="Close delete beat modal"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{
              duration: 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed left-1/2 top-1/2 z-9999 w-[92%] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-4xl border border-red-500/20 bg-white/95 dark:bg-[#07100b]/95 shadow-2xl backdrop-blur-2xl"
          >
            <button
              type="button"
              disabled={loading}
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-white/60 transition-colors hover:text-slate-950 dark:hover:text-white disabled:pointer-events-none disabled:opacity-50"
              aria-label="Close delete beat modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="px-5 pb-5 pt-6 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-600 dark:text-red-300 ring-1 ring-red-500/20">
                <AlertTriangle className="h-7 w-7" />
              </div>

              <h2 className="mt-4 font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                Delete Beat
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-white/55">
                This action cannot be undone.
              </p>

              <div className="mt-5 rounded-3xl border border-red-500/15 bg-red-500/5 p-4 text-center">
                <div className="mx-auto mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-600 dark:text-red-300">
                  <Trash2 className="h-5 w-5" />
                </div>

                <p className="mx-auto max-w-xs text-sm leading-6 text-slate-600 dark:text-white/65">
                  You are about to permanently remove this beat and all
                  associated files, licenses, previews, and records from the
                  server.
                </p>

                <div className="mt-4 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 py-4">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-slate-400 dark:text-white/35">
                    Selected Beat
                  </p>

                  <p className="mt-2 font-heading text-xl font-semibold text-slate-950 dark:text-white">
                    {beatTitle}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={loading}
                  onClick={onClose}
                  className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-5 text-sm font-semibold text-slate-700 dark:text-white/70 transition-colors hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-950 dark:hover:text-white disabled:pointer-events-none disabled:opacity-50 sm:w-36"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void onConfirm()}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-red-500 px-5 text-sm font-semibold text-slate-950 dark:text-white shadow-[0_0_24px_rgba(239,68,68,0.25)] transition-colors hover:bg-red-400 disabled:pointer-events-none disabled:opacity-70 sm:w-40"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4" />
                      Delete Beat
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