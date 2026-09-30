import type { ReactNode } from "react";

import { AdminAuthGuard } from "@/components/admin/layout/admin-auth-guard";
import { AdminSidebar } from "@/components/admin/layout/admin-sidebar";
import { AdminTopbar } from "@/components/admin/layout/admin-topbar";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <AdminAuthGuard>
        <div className="admin-shell min-h-screen overflow-x-clip bg-[#f6f8f6] text-slate-950 dark:bg-[#050706] dark:text-white">
          <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.07),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.035),transparent_34%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.14),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.08),transparent_36%)]" />

          <div className="relative z-10 flex min-h-screen">
            <AdminSidebar />

            <div className="min-w-0 flex-1 lg:pl-72">
              <AdminTopbar />

              <main className="min-w-0 overflow-x-clip px-4 py-6 sm:px-6 lg:px-8">{children}</main>
            </div>
          </div>
        </div>
    </AdminAuthGuard>
  );
}
