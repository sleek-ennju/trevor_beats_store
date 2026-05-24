"use client";

import { useState } from "react";
import { Bell, Menu, Search } from "lucide-react";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { AdminMobileSidebar } from "./admin-mobile-sidebar";


export function AdminTopbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const admin = useAdminAuthStore((state) => state.admin);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050706]/75 px-4 py-4 backdrop-blur-2xl sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-primary">
              Dashboard
            </p>

            <h1 className="mt-1 font-heading text-xl font-semibold text-white">
              Welcome back
              {admin?.name ? `, ${admin.name}` : ""}
            </h1>
          </div>

          <div className="hidden min-w-0 max-w-md flex-1 md:block">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />

              <input
                type="search"
                placeholder="Search dashboard..."
                className="h-11 w-full rounded-2xl border border-white/10 bg-white/[0.04] pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/30 focus:border-primary/50 focus:ring-2 focus:ring-primary/15"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/70 transition-colors hover:text-primary"
              aria-label="Notifications"
            >
              <Bell className="h-5 w-5" />
            </button>

            <div className="hidden items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">
                {admin?.name?.charAt(0).toUpperCase() ?? "A"}
              </div>

              <div className="leading-tight">
                <p className="text-sm font-semibold text-white">
                  {admin?.name ?? "Admin"}
                </p>

                <p className="text-xs text-white/40">
                  {admin?.roles ?? "Administrator"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/70 transition-colors hover:text-primary lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <AdminMobileSidebar
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
}