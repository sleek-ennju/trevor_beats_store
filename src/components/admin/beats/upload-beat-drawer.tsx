"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { UploadBeatProgress } from "./upload-beat-progress";

type UploadBeatDrawerProps = {
  open: boolean;
  step: number;
  mode: "create" | "edit";
  submitting?: boolean;
  onClose: () => void;
  onBack: () => void;
  onNext: () => void;
  onSubmit: () => void;
  children: React.ReactNode;
};

export function UploadBeatDrawer({
  open,
  step,
  mode,
  submitting = false,
  onClose,
  onBack,
  onNext,
  onSubmit,
  children,
}: UploadBeatDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            onClick={onClose}
            className="fixed inset-0 z-90 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed right-0 top-0 z-100 flex h-screen w-full max-w-2xl flex-col border-l border-white/10 bg-[#07100b] shadow-2xl"
          >
            <div className="border-b border-white/10 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl font-semibold text-white">
                    {mode === "create" ? "Upload Beat" : "Edit Beat"}
                  </h2>

                  <p className="mt-1 text-sm text-white/45">
                    {mode === "create"
                      ? "Create a new beat for your store."
                      : "Update this beat’s details, pricing, and files."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/60 transition-colors hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6">
                <UploadBeatProgress currentStep={step} />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {children}
            </div>

            <div className="border-t border-white/10 px-6 py-4">
                <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={step === 1 || submitting}
                      onClick={onBack}
                      className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white/60 transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-40"
                    >
                      Back
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={step === 4 ? onSubmit : onNext}
                      className="rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-60"
                    >
                      {step === 4
                        ? submitting
                          ? mode === "create"
                            ? "Uploading..."
                            : "Saving..."
                          : mode === "create"
                            ? "Upload Beat"
                            : "Save Changes"
                        : "Continue"}
                    </button>
                </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}