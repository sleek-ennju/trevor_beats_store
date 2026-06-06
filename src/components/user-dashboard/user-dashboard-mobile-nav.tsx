"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
  BadgeCheck,
  CalendarDays,
  Download,
  Home,
  LogOut,
  Music2,
  Settings,
  User,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";

type UserDashboardMobileNavProps = {
  open: boolean;
  onClose: () => void;
};

export function UserDashboardMobileNav({
  open,
  onClose,
}: UserDashboardMobileNavProps) {
  const pathname = usePathname();
  const logout = useAuthStore((state) => state.logout);

  const t = useTranslations("UserDashboardMobileNav");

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
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            onClick={onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label={t("closeNavigation")}
          />

          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 top-0 z-90 flex h-dvh w-[86%] max-w-sm flex-col border-r border-border bg-background p-4 shadow-2xl lg:hidden"
          >
            <div className="flex items-start justify-between gap-4 rounded-3xl border border-border bg-card p-4">
              <div>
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

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground"
                aria-label={t("closeMenu")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-6 min-h-0 flex-1 overflow-y-auto">
              <div className="space-y-2">
                {dashboardNavItems.map((item) => {
                  const isActive =
                    pathname === item.href || pathname.endsWith(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-primary text-white"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-border pt-5">
                <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  {t("explore")}
                </p>

                <div className="space-y-2">
                  {websiteNavItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>

            <button
              type="button"
              onClick={() => {
                onClose();
                void logout();
              }}
              className="mt-5 flex w-full items-center gap-3 rounded-2xl border border-red-500/15 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              {t("logout")}
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}