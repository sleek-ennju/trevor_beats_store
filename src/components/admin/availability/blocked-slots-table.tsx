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
    <div className="overflow-x-auto">
      <table className="w-full min-w-215 table-fixed text-left">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-[0.14em] text-white/35">
            <th className="w-48 px-6 py-4 font-medium">Date</th>
            <th className="w-36 px-6 py-4 font-medium">Start</th>
            <th className="w-36 px-6 py-4 font-medium">End</th>
            <th className="w-80 px-6 py-4 font-medium">Reason</th>
            <th className="w-44 px-6 py-4 font-medium">Updated</th>
            <th className="w-28 px-6 py-4 text-right font-medium">Action</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-white/10">
          {loading ? (
            <tr>
              <td colSpan={6} className="px-6 py-16">
                <div className="flex flex-col items-center gap-3 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  <p className="text-sm text-white/45">
                    Loading blocked slots...
                  </p>
                </div>
              </td>
            </tr>
          ) : slots.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-16 text-center">
                <p className="font-heading text-xl font-semibold text-white">
                  No blocked slots found
                </p>

                <p className="mt-2 text-sm text-white/45">
                  Create a blocked slot to stop bookings for a specific time.
                </p>
              </td>
            </tr>
          ) : (
            slots.map((slot) => (
              <tr key={slot.uuid} className="text-sm text-white/65">
                <td className="px-6 py-5 font-semibold text-white">
                  {slot.formatted_blocked_date}
                </td>

                <td className="px-6 py-5 whitespace-nowrap">
                  {slot.start_time}
                </td>

                <td className="px-6 py-5 whitespace-nowrap">
                  {slot.end_time}
                </td>

                <td className="px-6 py-5">
                  <p title={slot.reason} className="truncate">
                    {slot.reason}
                  </p>
                </td>

                <td className="px-6 py-5 text-white/45">{slot.updated_at}</td>

                <td className="px-6 py-5 text-right">
                  <BlockedSlotRowActions
                    blockedSlot={slot}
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