"use client";

import { Loader2 } from "lucide-react";

import type { AdminBlockedDate } from "@/lib/api/admin-availability-api";
import { BlockedDateRowActions } from "./blocked-date-row-actions";


type Props = {
  dates: AdminBlockedDate[];
  loading: boolean;
  onEdit: (blockedDate: AdminBlockedDate) => void;
  onRefresh: () => Promise<void>;
};

export function BlockedDatesTable({
  dates,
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
                    Loading blocked dates...
                  </p>
                </div>
          ) : dates.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <p className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                  No blocked dates found
                </p>

                <p className="mt-2 text-sm text-slate-500 dark:text-white/45">
                  Create a blocked date to stop bookings for a full day.
                </p>
              </div>
          ) : (
            dates.map((date) => (
              <article
                key={date.uuid ?? date.blocked_date}
                className="grid gap-4 px-5 py-5 text-sm text-slate-600 dark:text-white/65 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-950 dark:text-white">{date.formatted_blocked_date}</p>
                  <p title={date.reason} className="mt-1 break-words text-slate-600 dark:text-white/60">
                    {date.reason}
                  </p>
                  <p className="mt-3 text-xs text-slate-500 dark:text-white/40">Created {date.created_at} · Updated {date.updated_at}</p>
                </div>
                <div className="justify-self-start sm:justify-self-end">
                  <BlockedDateRowActions
                    blockedDate={date}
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
