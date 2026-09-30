"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  DollarSign,
  Headphones,
  Loader2,
  Megaphone,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";

import { getAdminDashboardHome } from "@/lib/api/admin-dashboard-api";
import type { AdminDashboardHomeData } from "@/lib/api/admin-dashboard-api";

import { AdminStatCard } from "@/components/admin/dashboard/admin-stat-card";
import { PromotionRequestsCard } from "@/components/admin/dashboard/promotion-requests-card";
import { RecentBookingsCard } from "@/components/admin/dashboard/recent-bookings-card";
import { RecentOrdersCard } from "@/components/admin/dashboard/recent-orders-card";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

function formatUSD(value: string | number) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function AdminDashboardPage() {
  const token = useAdminAuthStore((state) => state.token);
  const showToast = useCartToastStore((state) => state.showToast);

  const [dashboard, setDashboard] = useState<AdminDashboardHomeData | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      if (!token) return;

      try {
        setLoading(true);

        const response = await getAdminDashboardHome(token);

        if (!isMounted) return;

        setDashboard(response.data);
      } catch (error: unknown) {
        const message =
          error instanceof Error ? error.message : "Could not load dashboard";

        showToast(message);
      } finally {
        if (!isMounted) return;

        setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, [token, showToast]);

  const overview = dashboard?.stats.stats;

  const stats = useMemo(
    () => [
      {
        title: "Total Revenue",
        value: formatUSD(overview?.total_sales ?? 0),
        change: "All-time confirmed sales",
        icon: DollarSign,
      },
      {
        title: "Total Orders",
        value: String(overview?.total_orders ?? 0),
        change: `${overview?.total_pending_orders ?? 0} pending order${
          overview?.total_pending_orders === 1 ? "" : "s"
        }`,
        icon: ShoppingBag,
      },
      {
        title: "Active Bookings",
        value: String(overview?.active_bookings ?? 0),
        change: "Studio/service bookings",
        icon: CalendarDays,
      },
      {
        title: "Promotion Requests",
        value: String(overview?.active_promotions ?? 0),
        change: "Active promotion requests",
        icon: Megaphone,
      },
    ],
    [overview]
  );

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <p className="text-sm text-slate-500 dark:text-white/45">
            Loading dashboard overview...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6 pb-10">
      <section className="overflow-hidden rounded-4xl border border-slate-200/90 bg-white p-6 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-white/4 dark:shadow-none sm:p-8">
        <div className="flex flex-col justify-between gap-8 xl:flex-row xl:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Overview
            </p>

            <h2 className="mt-3 font-heading text-3xl font-semibold text-slate-950 dark:text-white md:text-4xl">
              Dashboard Overview
            </h2>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-white/55">
              Monitor sales, bookings, promotion requests, and recent activity
              across Trevor Beats.
            </p>
          </div>

          <div className="grid w-full gap-3 sm:grid-cols-2 xl:w-auto">
            <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-black/20 xl:min-w-42">
              <div className="flex items-center gap-2 text-primary">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Revenue
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-white/60">
                {formatUSD(overview?.total_sales ?? 0)}
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-200/90 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-black/20 xl:min-w-42">
              <div className="flex items-center gap-2 text-primary">
                <Headphones className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em]">
                  Orders
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-white/60">
                {overview?.total_orders ?? 0} total orders
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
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

      <section className="grid min-w-0 items-start gap-6 2xl:grid-cols-[minmax(0,1.65fr)_minmax(19rem,0.75fr)]">
        <div className="min-w-0"><RecentOrdersCard orders={dashboard?.stats.recent_orders ?? []} /></div>

        <div className="grid min-w-0 gap-6 md:grid-cols-2 2xl:grid-cols-1">
          <RecentBookingsCard
            bookings={dashboard?.stats.recent_bookings ?? []}
          />

          <PromotionRequestsCard
            promotions={dashboard?.stats.recent_promotions ?? []}
          />
        </div>
      </section>
    </div>
  );
}
