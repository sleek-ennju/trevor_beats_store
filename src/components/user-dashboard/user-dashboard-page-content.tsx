"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  BadgeCheck,
  Clock3,
  Download,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import {
  getRecentUserLicenses,
  getUserLicenseStats,
  type UserLicenseStats,
  type GetRecentUserLicensesData,
} from "@/lib/api/user-dashboard-api";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

const emptyStats: UserLicenseStats = {
  total_licenses: 0,
  active_licenses: 0,
  expired_licenses: 0,
  total_downloads: 0,
};

type RecentLicense = GetRecentUserLicensesData["data"][number];

export function UserDashboardPageContent() {
    const token = useAuthStore((state) => state.token);
    const user = useAuthStore((state) => state.user);
    const showToast = useCartToastStore((state) => state.showToast);

    const [stats, setStats] = useState<UserLicenseStats>(emptyStats);
    const [recentLicenses, setRecentLicenses] = useState<RecentLicense[]>([]);
    const [loading, setLoading] = useState(true);

    const firstName = useMemo(() => {
        const displayName = user?.username || user?.email || "there";

        return displayName.split(" ")[0];
    }, [user]);

  const fetchDashboard = useCallback(async () => {
    if (!token) return;

    try {
      setLoading(true);

      const [statsResponse, recentResponse] = await Promise.all([
        getUserLicenseStats(token),
        getRecentUserLicenses(token),
      ]);

      setStats(statsResponse.data.data);
      setRecentLicenses(recentResponse.data.data);
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : "Could not load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, [token, showToast]);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  return (
    <div className="space-y-8 pb-16">
      <section className="overflow-hidden rounded-4xl border border-border bg-card/80 p-6 shadow-sm md:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Customer Portal
            </div>

            <h1 className="mt-5 font-heading text-3xl font-semibold text-foreground md:text-4xl">
              Welcome back, {firstName} 👋
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              Manage your purchased beats, license keys, usage rights, and
              downloads from one premium dashboard.
            </p>
          </div>

          <div className="rounded-3xl border border-primary/20 bg-primary/10 p-5 text-center">
            <p className="text-sm text-muted-foreground">Licenses Owned</p>
            <p className="mt-2 font-heading text-4xl font-semibold text-primary">
              {stats.total_licenses}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BadgeCheck}
          label="Total Licenses"
          value={stats.total_licenses}
          description="Purchased licenses"
          loading={loading}
        />

        <StatCard
          icon={ShieldCheck}
          label="Active Licenses"
          value={stats.active_licenses}
          description="Ready to use"
          loading={loading}
        />

        <StatCard
          icon={Clock3}
          label="Expired Licenses"
          value={stats.expired_licenses}
          description="No longer active"
          loading={loading}
        />

        <StatCard
          icon={Download}
          label="Downloads"
          value={stats.total_downloads}
          description="Total beat downloads"
          loading={loading}
        />
      </section>

      <section className="rounded-4xl border border-border bg-card/80 p-5 md:p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              Recent Purchases
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Your latest beat licenses and downloads.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-center">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Loading recent purchases...
              </p>
            </div>
          </div>
        ) : recentLicenses.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center text-center">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <BadgeCheck className="h-6 w-6" />
            </div>

            <h3 className="font-heading text-xl font-semibold text-foreground">
              No licenses yet
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Once you purchase beats, your licenses will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {recentLicenses.map((license) => (
              <RecentLicenseCard key={license.uuid} license={license} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  description,
  loading,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  description: string;
  loading: boolean;
}) {
  return (
    <article className="rounded-3xl border border-border bg-card/80 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>

          <h2 className="mt-2 font-heading text-3xl font-semibold text-foreground">
            {loading ? "—" : value}
          </h2>

          <p className="mt-1 text-xs text-muted-foreground">{description}</p>
        </div>

        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </article>
  );
}

function RecentLicenseCard({ license }: { license: RecentLicense }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-border bg-background shadow-sm">
      <div className="relative aspect-[1.35/1] bg-muted">
        <Image
          src={license.beat_image}
          alt={license.beat_title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 25vw"
        />

        <span className="absolute left-3 top-3 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
          {license.license_display}
        </span>
      </div>

      <div className="p-4">
        <h3 className="truncate font-heading text-lg font-semibold text-foreground">
          {license.beat_title}
        </h3>

        <p className="mt-1 truncate text-xs text-muted-foreground">
          {license.license_key}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>{new Date(license.purchase_date).toLocaleDateString()}</span>
          <span>{license.download_count} downloads</span>
        </div>
      </div>
    </article>
  );
}