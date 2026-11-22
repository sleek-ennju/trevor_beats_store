"use client";

import { useEffect, useState } from "react";
import { CalendarDays, DollarSign, Megaphone, ShoppingBag } from "lucide-react";

import { AdminStatCard } from "@/components/admin/dashboard/admin-stat-card";
import {
  getAdminDashboardHome,
  type AdminDashboardStats,
} from "@/lib/api/admin-dashboard-api";
import { useAdminAuthStore } from "@/store/admin-auth-store";

type Count = { label: string; value: number };
type Audience = {
  activeUsers: number;
  sessions: number;
  pageViews: number;
  trend: Count[];
  pages: Count[];
  sources: Count[];
  events: Count[];
};

const shoppingEvents = [
  ["view_item", "Beat detail views"],
  ["preview_start", "Preview starts"],
  ["select_license", "License selections"],
  ["add_to_cart", "Cart additions"],
  ["begin_checkout", "Checkout starts"],
  ["add_payment_info", "Payment methods selected"],
];

function RankedBars({ title, unit, rows }: { title: string; unit: string; rows: Count[] }) {
  const largest = Math.max(1, ...rows.map(({ value }) => value));

  return (
    <section className="min-w-0 rounded-2xl border border-border bg-background p-4 sm:p-5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{unit}</p>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No activity in this period.</p>
      ) : (
        <dl className="mt-4 space-y-4">
          {rows.map(({ label, value }) => (
            <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 text-sm">
              <dt className="wrap-anywhere">{label}</dt>
              <dd className="font-semibold tabular-nums">{value.toLocaleString()}</dd>
              <div aria-hidden="true" className="col-span-2 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary" style={{ width: `${value / largest * 100}%` }} />
              </div>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

function parseDay(date: string) {
  return new Date(`${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}T00:00:00Z`);
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(parseDay(date));
}

function DailyTraffic({ rows }: { rows: Count[] }) {
  const peak = rows.reduce<Count | undefined>(
    (highest, day) => !highest || day.value > highest.value ? day : highest,
    undefined,
  );
  const latest = rows.at(-1);

  return (
    <section className="rounded-2xl border border-border bg-background p-4 sm:p-5">
      <h3 className="font-semibold">Visits over time</h3>
      {latest && peak && peak.value > 0 ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground">
            Busiest recorded day: {formatDay(peak.label)} · {peak.value.toLocaleString()} visits
          </p>
          <div aria-hidden="true" className="relative mt-5 flex gap-2">
            <div className="flex h-32 flex-col justify-between text-xs tabular-nums text-muted-foreground">
              <span>{peak.value}</span><span>0</span>
            </div>
            <div className="grid h-32 flex-1 grid-rows-1 items-end gap-0.5 border-y border-border sm:gap-1" style={{ gridTemplateColumns: "repeat(28, minmax(0, 1fr))" }}>
              {rows.map(({ label, value }) => {
                const daysBeforeLatest = (parseDay(latest.label).getTime() - parseDay(label).getTime()) / 86_400_000;
                const column = 28 - daysBeforeLatest;
                return <div key={label} title={`${formatDay(label)}: ${value} visits`} className="rounded-t-sm bg-primary" style={{ gridColumn: column, height: `${value / peak.value * 100}%` }} />;
              })}
            </div>
          </div>
          <p className="mt-2 text-right text-xs text-muted-foreground">One bar per day · Latest recorded date: {formatDay(latest.label)}</p>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-medium">See exact daily counts</summary>
            <dl className="mt-2 divide-y divide-border">
              {rows.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <dt>{formatDay(label)}</dt><dd>{value.toLocaleString()} visits</dd>
                </div>
              ))}
            </dl>
          </details>
        </>
      ) : <p className="mt-2 text-sm text-muted-foreground">No visits recorded in this period.</p>}
    </section>
  );
}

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
    <div className="flex flex-col gap-8">
      <header className="rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h1 className="text-3xl font-semibold">Analytics</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review store performance and audience activity.
        </p>
      </header>

      <section aria-labelledby="store-performance" className="order-last space-y-4">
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
              ["Active visitors", audience.activeUsers],
              ["Visits", audience.sessions],
              ["Page views", audience.pageViews],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl border border-border bg-background p-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-2 text-2xl font-semibold">{value.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        )}
        {audience && audience !== "error" && (
          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            <div className="xl:col-span-2"><DailyTraffic rows={audience.trend} /></div>
            <RankedBars title="Most viewed pages" unit="Page views · See what people explore most" rows={audience.pages} />
            <RankedBars title="Where visitors came from" unit="Visits by source · See which channels bring people in" rows={audience.sources} />
            <div className="xl:col-span-2">
            <RankedBars title="Beat and checkout activity" unit="Recorded actions. A visitor can perform an action more than once." rows={shoppingEvents.map(([event, label]) => ({
              label,
              value: audience.events.find((row) => row.label === event)?.value ?? 0,
            }))} />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
