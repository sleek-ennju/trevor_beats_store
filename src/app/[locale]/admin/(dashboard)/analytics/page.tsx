"use client";

import { useEffect, useState } from "react";
import { CalendarDays, DollarSign, Megaphone, ShoppingBag } from "lucide-react";

import { AdminStatCard } from "@/components/admin/dashboard/admin-stat-card";
import {
  getAdminDashboardHome,
  type AdminDashboardStats,
} from "@/lib/api/admin-dashboard-api";
import { useAdminAuthStore } from "@/store/admin-auth-store";

type Audience = { activeUsers: number; sessions: number; pageViews: number };

type Report =
  | { status: "loading" | "error" }
  | { status: "ready"; totals: AdminDashboardStats };

export default function AdminAnalyticsPage() {
  const token = useAdminAuthStore((state) => state.token);
  const [report, setReport] = useState<Report>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [audience, setAudience] = useState<Audience | "error" | null>(null);
  const [audienceAttempt, setAudienceAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    fetch("/api/admin/analytics", {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) throw new Error("Report unavailable");
        return response.json() as Promise<Audience>;
      })
      .then((data) => {
        if (!controller.signal.aborted) setAudience(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setAudience("error");
      });
    return () => controller.abort();
  }, [token, audienceAttempt]);

  useEffect(() => {
    if (!token) return;
    let active = true;

    getAdminDashboardHome(token)
      .then(({ success, data }) => {
        if (!active) return;
        const totals = data?.stats?.stats;
        setReport(success && totals ? { status: "ready", totals } : { status: "error" });
      })
      .catch(() => {
        if (active) setReport({ status: "error" });
      });

    return () => { active = false; };
  }, [attempt, token]);

  const totals = report.status === "ready" ? report.totals : null;

  return (
    <div className="space-y-8">
      <header className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h1 className="text-3xl font-semibold">Analytics</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review store performance and audience activity.
        </p>
      </header>

      <section aria-labelledby="store-performance" className="space-y-4">
        <h2 id="store-performance" className="text-xl font-semibold">Store performance</h2>
        {report.status === "loading" && <p role="status">Loading store totals…</p>}
        {report.status === "error" && (
          <div role="alert" className="rounded-2xl border border-border bg-card p-5">
            <p>Store totals could not be loaded.</p>
            <button type="button" className="mt-3 underline" onClick={() => {
              setReport({ status: "loading" });
              setAttempt((previous) => previous + 1);
            }}>Try again</button>
          </div>
        )}
        {totals && (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <AdminStatCard title="Total revenue" value={Number(totals.total_sales).toLocaleString("en-US", { style: "currency", currency: "USD" })} change="All-time confirmed sales" icon={DollarSign} />
            <AdminStatCard title="Total orders" value={totals.total_orders.toLocaleString()} change={`${totals.total_pending_orders.toLocaleString()} pending`} icon={ShoppingBag} />
            <AdminStatCard title="Active bookings" value={totals.active_bookings.toLocaleString()} change="Studio and service bookings" icon={CalendarDays} />
            <AdminStatCard title="Active promotions" value={totals.active_promotions.toLocaleString()} change="Promotion requests" icon={Megaphone} />
          </div>
        )}
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Website activity</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Google Analytics · Last 28 complete days · Consenting visitors
        </p>
        {audience === null && <p className="mt-4" role="status">Loading audience report…</p>}
        {audience === "error" && (
          <div className="mt-4" role="alert">
            <p>Website activity could not be loaded.</p>
            <button type="button" className="mt-2 underline" onClick={() => {
              setAudience(null);
              setAudienceAttempt((previous) => previous + 1);
            }}>Try again</button>
          </div>
        )}
        {audience && audience !== "error" && (
          <dl className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              ["Active users", audience.activeUsers],
              ["Sessions", audience.sessions],
              ["Page views", audience.pageViews],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border bg-background p-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-2 text-2xl font-semibold">{value.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        )}
        <a href="https://analytics.google.com/" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white">
          Open Google Analytics
        </a>
      </section>
    </div>
  );
}
