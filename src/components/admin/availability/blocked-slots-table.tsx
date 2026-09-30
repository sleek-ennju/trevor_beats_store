"use client";

import { Loader2 } from "lucide-react";

import type { AdminBlockedSlot } from "@/lib/api/admin-availability-api";
import { BlockedSlotRowActions } from "./blocked-slot-row-actions";

type Props = {
  slots: AdminBlockedSlot[];
  loading: boolean;
  onEdit: (blockedSlot: AdminBlockedSlot) => void;
  onRefresh: () => Promise<void>;
};

export function BlockedSlotsTable({
  slots,
  loading,
  onEdit,
  onRefresh,
}: Props) {
  return (
    <div className="divide-y divide-white/10">
          {loading ? (
                <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  <p className="text-sm text-slate-500 dark:text-white/45">
                    Loading blocked slots...
                  </p>
                </div>
          ) : slots.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  No blocked slots found
                </p>

                <p className="mt-2 text-sm text-slate-500 dark:text-white/45">
                  Create a blocked slot to stop bookings for a specific time.
                </p>
              </div>
          ) : (
            slots.map((slot) => (
              <article key={slot.uuid} className="grid gap-4 px-5 py-5 text-sm text-slate-600 dark:text-white/65 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <p className="font-semibold text-slate-950 dark:text-white">{slot.formatted_blocked_date}</p>
                    <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 text-xs font-semibold text-slate-700 dark:text-white/70">{slot.start_time}–{slot.end_time}</span>
                  </div>
                  <p title={slot.reason} className="mt-2 break-words text-slate-600 dark:text-white/60">
                    {slot.reason}
                  </p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-white/40">Updated {slot.updated_at}</p>
                </div>
                <div className="justify-self-start sm:justify-self-end">
                  <BlockedSlotRowActions
                    blockedSlot={slot}
                    onEdit={onEdit}
                    onRefresh={onRefresh}
                  />
                </div>
              </article>
            ))
          )}
    </div>
  );
}
