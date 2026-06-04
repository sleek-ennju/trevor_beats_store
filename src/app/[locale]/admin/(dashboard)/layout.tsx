import type { ReactNode } from "react";

import { AdminAuthGuard } from "@/components/admin/layout/admin-auth-guard";
import { AdminSidebar } from "@/components/admin/layout/admin-sidebar";
import { AdminTopbar } from "@/components/admin/layout/admin-topbar";
import { ForceDarkTheme } from "@/components/providers/force-dark-theme";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminAuthGuard>
      <ForceDarkTheme>
        <div className="dark min-h-screen bg-[#050706] text-white">
          <div className="fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.14),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.08),transparent_36%)]" />

          <div className="relative z-10 flex min-h-screen">
            <AdminSidebar />

            <div className="min-w-0 flex-1 lg:pl-72">
              <AdminTopbar />

              <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
            </div>
          </div>
        </div>
      </ForceDarkTheme>
    </AdminAuthGuard>
  );
}