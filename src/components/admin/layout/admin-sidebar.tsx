"use client";

import Image from "@/components/ui/smart-image";
import { Link, usePathname } from "@/i18n/navigation";
import {
  Bell,
  CalendarRange,
  Disc3,
  LayoutDashboard,
  ChartNoAxesCombined,
  LogOut,
  Megaphone,
  Music2,
  Settings,
  ShoppingBag,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useRouter } from "@/i18n/navigation";
import { useState } from "react";

const navItems = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: ChartNoAxesCombined,
  },
  {
    label: "Beats",
    href: "/admin/beats",
    icon: Disc3,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Services",
    href: "/admin/services",
    icon: Music2,
  },
  {
    label: "Promotions",
    href: "/admin/promotions",
    icon: Megaphone,
  },
  {
    label: "Availability",
    href: "/admin/availability",
    icon: CalendarRange,
  },
  {
    label: "Notifications",
    href: "/admin/notifications",
    icon: Bell,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const logout = useAdminAuthStore((state) => state.logout);

  const showToast = useCartToastStore((state) => state.showToast);

  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      await logout();

      showToast("Logged out successfully");

      router.replace("/admin/login");
    } catch {
      showToast("Could not logout admin");
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 border-r border-slate-200/80 bg-white/95 px-4 py-5 shadow-[8px_0_40px_rgba(15,23,42,0.035)] backdrop-blur-2xl dark:border-white/10 dark:bg-black/30 dark:shadow-none lg:block">
      <div className="flex h-full min-h-0 flex-col">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-2">
          <div className="relative h-11 w-11 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5">
            <Image
              src="/essentials/trevor-dove-loader.png"
              alt="Trevor Beats"
              fill
              sizes="44px"
              className="object-contain p-2"
            />
          </div>

          <div>
            <p className="font-heading text-base font-semibold text-slate-950 dark:text-white">
              Trevor Beats
            </p>
            <p className="text-xs text-slate-500 dark:text-white/45">Admin Control</p>
          </div>
        </Link>

        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200",
                  isActive
                    ? "bg-primary text-white shadow-[0_0_24px_rgba(34,197,94,0.22)]"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 dark:text-white/55 dark:hover:bg-white/5 dark:hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive
                      ? "text-white"
                      : "text-slate-900 group-hover:text-primary dark:text-white/70"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-2xl border border-red-500/15 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10 disabled:pointer-events-none disabled:opacity-70"
          >
            <LogOut className="h-4 w-4" />

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </aside>
  );
}
