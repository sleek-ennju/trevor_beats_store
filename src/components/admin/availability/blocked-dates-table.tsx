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
    <div className="overflow-x-auto">
      <table className="w-full min-w-190 table-fixed text-left">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-[0.14em] text-white/35">
            <th className="w-48 px-6 py-4 font-medium">Blocked Date</th>
            <th className="w-80 px-6 py-4 font-medium">Reason</th>
            <th className="w-44 px-6 py-4 font-medium">Created</th>
            <th className="w-44 px-6 py-4 font-medium">Updated</th>
            <th className="w-28 px-6 py-4 text-right font-medium">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-white/10">
          {loading ? (
            <tr>
              <td colSpan={5} className="px-6 py-16">
                <div className="flex flex-col items-center gap-3 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  <p className="text-sm text-white/45">
                    Loading blocked dates...
                  </p>
                </div>
              </td>
            </tr>
          ) : dates.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-16 text-center">
                <p className="font-heading text-xl font-semibold text-white">
                  No blocked dates found
                </p>

                <p className="mt-2 text-sm text-white/45">
                  Create a blocked date to stop bookings for a full day.
                </p>
              </td>
            </tr>
          ) : (
            dates.map((date) => (
              <tr
                key={date.uuid ?? date.blocked_date}
                className="text-sm text-white/65"
              >
                <td className="px-6 py-5 font-semibold text-white">
                  {date.formatted_blocked_date}
                </td>

                <td className="px-6 py-5">
                  <p title={date.reason} className="truncate">
                    {date.reason}
                  </p>
                </td>

                <td className="px-6 py-5 text-white/45">{date.created_at}</td>

                <td className="px-6 py-5 text-white/45">{date.updated_at}</td>

                <td className="px-6 py-5 text-right">
                  <BlockedDateRowActions
                    blockedDate={date}
                    onEdit={onEdit}
                    onRefresh={onRefresh}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}