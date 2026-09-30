import { Link } from "@/i18n/navigation";
import { ArrowUpRight, CalendarDays } from "lucide-react";

import type { AdminDashboardServiceRequest } from "@/lib/api/admin-dashboard-api";

type RecentBookingsCardProps = {
  bookings: AdminDashboardServiceRequest[];
};

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatServiceTitle(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function RecentBookingsCard({
  bookings,
}: RecentBookingsCardProps) {
  return (
    <section className="min-w-0 rounded-[1.75rem] border border-slate-200/90 bg-white p-5 shadow-[0_14px_40px_rgba(15,23,42,0.045)] dark:border-white/10 dark:bg-white/4.5 dark:shadow-none">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
            Recent Bookings
          </h2>

          <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
            Upcoming studio and service requests
          </p>
        </div>

        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          View
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-3">
        {bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-6 text-center">
            <p className="text-sm text-slate-500 dark:text-white/45">
              No recent bookings available.
            </p>
          </div>
        ) : (
          bookings.map((booking) => (
            <article
              key={booking.uuid}
              className="flex items-center gap-3 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4 transition-colors hover:bg-slate-100/70 dark:hover:bg-white/3"
            >
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <CalendarDays className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                  {formatServiceTitle(booking.service_title)}
                </h3>

                <p className="mt-1 truncate text-xs text-slate-500 dark:text-white/45">
                  {booking.fullname}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs font-medium text-slate-600 dark:text-white/55">
                  {formatDate(booking.created_at)}
                </p>

                <p className="mt-1 text-xs text-primary">
                  ${booking.amount}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
