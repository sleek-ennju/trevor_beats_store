import { Link } from "@/i18n/navigation";
import { ArrowUpRight, CalendarDays } from "lucide-react";

const bookings = [
  {
    title: "Studio Session",
    customer: "Marcus Henry",
    date: "May 16",
  },
  {
    title: "Mixing & Mastering",
    customer: "Jenna Cole",
    date: "May 17",
  },
  {
    title: "Studio Session",
    customer: "Victor Paul",
    date: "May 18",
  },
];

export function RecentBookingsCard() {
  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-white/[0.045] p-5 backdrop-blur-xl">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="font-heading text-lg font-semibold text-white">
            Recent Bookings
          </h2>
          <p className="mt-1 text-xs text-white/40">
            Upcoming studio and service requests
          </p>
        </div>

        <Link
          href="/admin/bookings"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary"
        >
          View
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-3">
        {bookings.map((booking) => (
          <article
            key={`${booking.title}-${booking.customer}`}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 p-4"
          >
            <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <CalendarDays className="h-5 w-5" />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="truncate text-sm font-semibold text-white">
                {booking.title}
              </h3>
              <p className="mt-1 truncate text-xs text-white/45">
                {booking.customer}
              </p>
            </div>

            <p className="text-xs font-medium text-white/45">{booking.date}</p>
          </article>
        ))}
      </div>
    </section>
  );
}