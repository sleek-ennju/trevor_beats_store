"use client";

import { Loader2, X } from "lucide-react";

type EditBlockedSlotModalProps = {
  open: boolean;
  date: string;
  startTime: string;
  endTime: string;
  loading: boolean;
  onDateChange: (value: string) => void;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function EditBlockedSlotModal({
  open,
  date,
  startTime,
  endTime,
  loading,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  onClose,
  onSubmit,
}: EditBlockedSlotModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-4xl border border-slate-200/90 bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#07100b]">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
              Edit Blocked Slot
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-white/45">
              Update the blocked time slot.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-600 dark:text-white/60 transition-colors hover:text-slate-950 dark:hover:text-white disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <input
            type="date"
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
            className="h-12 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="time"
              value={startTime}
              onChange={(event) => onStartTimeChange(event.target.value)}
              className="h-12 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
            />

            <input
              type="time"
              value={endTime}
              onChange={(event) => onEndTimeChange(event.target.value)}
              className="h-12 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 px-4 text-sm text-slate-950 dark:text-white outline-none focus:border-primary/50"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-5 py-3 text-sm font-semibold text-slate-600 dark:text-white/60 transition-colors hover:text-slate-950 dark:hover:text-white disabled:pointer-events-none disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onSubmit}
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
