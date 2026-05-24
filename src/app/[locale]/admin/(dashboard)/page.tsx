import {
    CalendarDays,
    DollarSign,
    Headphones,
    Megaphone,
    ShoppingBag,
    TrendingUp,
} from "lucide-react";

import { AdminStatCard } from "@/components/admin/dashboard/admin-stat-card";
import { PromotionRequestsCard } from "@/components/admin/dashboard/promotion-requests-card";
import { RecentBookingsCard } from "@/components/admin/dashboard/recent-bookings-card";
import { RecentOrdersCard } from "@/components/admin/dashboard/recent-orders-card";


const stats = [
  {
    title: "Total Revenue",
    value: "$1,800",
    change: "+12.5% from last month",
    icon: DollarSign,
  },
  {
    title: "Beat Sales",
    value: "$1,800",
    change: "+8.2% from last month",
    icon: ShoppingBag,
  },
  {
    title: "Active Bookings",
    value: "12",
    change: "3 pending confirmation",
    icon: CalendarDays,
  },
  {
    title: "Promotion Requests",
    value: "8",
    change: "4 new requests",
    icon: Megaphone,
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6 pb-10">
      <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Overview
            </p>

            <h2 className="mt-3 font-heading text-3xl font-semibold text-white md:text-4xl">
              Dashboard Overview
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/55">
              Monitor sales, bookings, promotion requests, and recent activity
              across Trevor Beats.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:flex">
            <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
              <div className="flex items-center gap-2 text-primary">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Growth
                </span>
              </div>
              <p className="mt-2 text-sm text-white/60">+18.4% this month</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
              <div className="flex items-center gap-2 text-primary">
                <Headphones className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Plays
                </span>
              </div>
              <p className="mt-2 text-sm text-white/60">24.7K previews</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <AdminStatCard
            key={stat.title}
            title={stat.title}
            value={stat.value}
            change={stat.change}
            icon={stat.icon}
          />
        ))}
      </section>

      <section className="grid items-start gap-6 xl:grid-cols-[1.35fr_0.9fr]">
        <RecentOrdersCard />

        <div className="space-y-6">
          <RecentBookingsCard />
          <PromotionRequestsCard />
        </div>
      </section>
    </div>
  );
}