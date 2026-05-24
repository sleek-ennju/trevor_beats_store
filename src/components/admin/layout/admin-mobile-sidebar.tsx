"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  Disc3,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Music2,
  Settings,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";

import { Link, usePathname, useRouter } from "@/i18n/navigation";

import { cn } from "@/lib/utils/utils";

import { useAdminAuthStore } from "@/store/admin-auth-store";

type AdminMobileSidebarProps = {
  open: boolean;
  onClose: () => void;
};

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
  {
    label: "Bookings",
    href: "/admin/bookings",
    icon: CalendarDays,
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
    label: "Customers",
    href: "/admin/customers",
    icon: Users,
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: BarChart3,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
  },
];

export function AdminMobileSidebar({
  open,
  onClose,
}: AdminMobileSidebarProps) {
  const pathname = usePathname();

  const router = useRouter();

  const logout = useAdminAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();

    onClose();

    router.push("/admin/login");
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar overlay"
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.aside
            className="fixed left-0 top-0 z-90 flex h-dvh w-[min(88vw,22rem)] flex-col border-r border-white/10 bg-[#050706]/95 p-5 shadow-2xl backdrop-blur-2xl lg:hidden"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{
              duration: 0.26,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="mb-7 flex items-center justify-between gap-4">
              <Link
                href="/admin"
                onClick={onClose}
                className="flex items-center gap-3"
              >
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

                  <p className="text-xs text-white/45">
                    Admin Control
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/70 transition-colors hover:text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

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
                    onClick={onClose}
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
                        isActive
                          ? "text-white"
                          : "text-white/40 group-hover:text-primary"
                      )}
                    />

                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-4 shrink-0 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-primary">
                Secure Zone
              </p>

              <button
                type="button"
                onClick={handleLogout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white/75 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}