"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

import { UploadBeatProgress } from "./upload-beat-progress";

type UploadBeatDrawerProps = {
  open: boolean;
  step: number;
  mode: "create" | "edit";
  submitting?: boolean;
  uploadProgress: {
    audio_preview: number;
    audio_file: number;
    wave_file: number;
    stem_file: number;
  };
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
  uploadProgress,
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
            className="fixed right-0 top-0 z-100 flex h-screen w-full max-w-2xl flex-col border-l border-slate-200/90 bg-[#f8faf8] shadow-2xl dark:border-white/10 dark:bg-[#07100b]"
          >
            <div className="border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                    {mode === "create" ? "Upload Beat" : "Edit Beat"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
                    {mode === "create"
                      ? "Create a new beat for your store."
                      : "Update this beat’s details, pricing, and files."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-white/60 transition-colors hover:text-slate-950 dark:hover:text-white"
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

            <div className="border-t border-slate-200/90 dark:border-white/10 px-6 py-4">
              {submitting && step === 4 && (
                UploadBeatFileProgress({ progress: uploadProgress })
              )}

              <div className="flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={step === 1 || submitting}
                    onClick={onBack}
                    className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-5 py-3 text-sm font-semibold text-slate-600 dark:text-white/60 transition-colors hover:text-slate-950 dark:hover:text-white disabled:pointer-events-none disabled:opacity-40"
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




function UploadBeatFileProgress({
  progress,
}: {
  progress: {
    audio_preview: number;
    audio_file: number;
    wave_file: number;
    stem_file: number;
  };
}) {
  return (
    <div className="mb-4 space-y-3 rounded-3xl border border-primary/20 bg-primary/10 p-4">
      <p className="text-sm font-semibold text-slate-950 dark:text-white">
        Uploading beat files...
      </p>

      <UploadProgressRow label="Preview MP3" progress={progress.audio_preview} />
      <UploadProgressRow label="Licensed MP3" progress={progress.audio_file} />
      <UploadProgressRow label="WAV File" progress={progress.wave_file} />
      <UploadProgressRow label="Stem ZIP" progress={progress.stem_file} />
    </div>
  );
}

function UploadProgressRow({
  label,
  progress,
}: {
  label: string;
  progress: number;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-3 text-xs">
        <span className="text-slate-600 dark:text-white/65">{label}</span>
        <span className="font-semibold text-primary">{progress}%</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/90 dark:bg-black/30">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
