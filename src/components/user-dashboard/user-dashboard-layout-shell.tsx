"use client";

import { useState } from "react";

import { UserDashboardHeader } from "./user-dashboard-header";
import { UserDashboardMobileNav } from "./user-dashboard-mobile-nav";
import { UserDashboardSidebar } from "./user-dashboard-sidebar";

type UserDashboardLayoutShellProps = {
  children: React.ReactNode;
};

export function UserDashboardLayoutShell({
  children,
}: UserDashboardLayoutShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="flex min-h-dvh">
        <UserDashboardSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <UserDashboardHeader
            onOpenMobileNav={() => setMobileNavOpen(true)}
          />

          <main className="flex-1 px-4 py-6 md:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>

      <UserDashboardMobileNav
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
    </div>
  );
}