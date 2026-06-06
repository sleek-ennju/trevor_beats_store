"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  BadgeCheck,
  CalendarDays,
  Download,
  Home,
  LogOut,
  Music2,
  Settings,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";

export function UserDashboardSidebar() {
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);

  const t = useTranslations("UserDashboardSidebar");

  const dashboardNavItems = [
    {
      label: t("overview"),
      href: "/dashboard",
      icon: Home,
    },
    {
      label: t("licenses"),
      href: "/dashboard/licenses",
      icon: BadgeCheck,
    },
    {
      label: t("downloads"),
      href: "/dashboard/downloads",
      icon: Download,
    },
    {
      label: t("profile"),
      href: "/dashboard/profile",
      icon: User,
    },
    {
      label: t("settings"),
      href: "/dashboard/settings",
      icon: Settings,
    },
  ];

  const websiteNavItems = [
    {
      label: t("browseBeats"),
      href: "/beats",
      icon: Music2,
    },
    {
      label: t("bookStudio"),
      href: "/services/studio-booking",
      icon: CalendarDays,
    },
  ];

  return (
    <aside className="hidden min-h-dvh w-72 shrink-0 border-r border-border bg-card/80 px-4 py-5 backdrop-blur-xl lg:flex lg:flex-col">
      <div className="rounded-3xl border border-border bg-background/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          Trevor Beats
        </p>

        <h2 className="mt-2 font-heading text-xl font-semibold text-foreground">
          {t("customerPortal")}
        </h2>

        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          {t("portalDescription")}
        </p>
      </div>

      <nav className="mt-6 space-y-6">
        <div className="space-y-2">
          {dashboardNavItems.map((item) => {
            const isActive =
              pathname === item.href || pathname.endsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-white shadow-[0_0_24px_rgba(34,197,94,0.18)]"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="border-t border-border pt-5">
          <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {t("explore")}
          </p>

          <div className="space-y-2">
            {websiteNavItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="mt-auto pt-6">
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-3 rounded-2xl border border-red-500/15 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
        >
          <LogOut className="h-4 w-4" />
          {t("logout")}
        </button>
      </div>
    </aside>
  );
}