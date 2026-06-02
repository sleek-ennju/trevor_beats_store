"use client";

import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
import {
  // BarChart3,
  Bell,
  // CalendarDays,
  CalendarRange,
  Disc3,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Music2,
  Settings,
  ShoppingBag,
  // Users,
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
    label: "Beats",
    href: "/admin/beats",
    icon: Disc3,
  },
  {
    label: "Orders",
    href: "/admin/orders",
    icon: ShoppingBag,
  },
  // {
  //   label: "Bookings",
  //   href: "/admin/bookings",
  //   icon: CalendarDays,
  // },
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
  // {
  //   label: "Customers",
  //   href: "/admin/customers",
  //   icon: Users,
  // },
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
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 border-r border-white/10 bg-black/30 px-4 py-5 backdrop-blur-2xl lg:block">
      <div className="flex h-full min-h-0 flex-col">
        <Link href="/admin" className="mb-8 flex items-center gap-3 px-2">
          <div className="relative h-11 w-11 overflow-hidden rounded-2xl border border-white/10 bg-white/5">
            <Image
              src="/essentials/trevor-dove-loader.png"
              alt="Trevor Beats"
              fill
              sizes="44px"
              className="object-contain p-2"
            />
          </div>

          <div>
            <p className="font-heading text-base font-semibold text-white">
              Trevor Beats
            </p>
            <p className="text-xs text-white/45">Admin Control</p>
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
                    : "text-white/55 hover:bg-white/5 hover:text-white"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isActive ? "text-white" : "text-white/40 group-hover:text-primary"
                  )}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 shrink-0 rounded-3xl border border-white/10 bg-white/4 p-4">
          <p className="text-xs uppercase tracking-[0.18em] text-primary">
            Secure Zone
          </p>

          <p className="mt-2 text-xs leading-5 text-white/45">
            Restricted dashboard access for Trevor Beats administrators.
          </p>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className=" mt-2 flex w-full items-center gap-3 rounded-2xl border border-red-500/10 bg-red-500/5 px-4 py-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10 disabled:pointer-events-none disabled:opacity-70"
          >
            <LogOut className="h-4 w-4" />

            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </div>
    </aside>
  );
}