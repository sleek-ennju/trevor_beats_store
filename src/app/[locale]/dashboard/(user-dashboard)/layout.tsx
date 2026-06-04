import { UserDashboardAuthGuard } from "@/components/user-dashboard/user-dashboard-auth-guard";
import { UserDashboardLayoutShell } from "@/components/user-dashboard/user-dashboard-layout-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserDashboardAuthGuard>
      <UserDashboardLayoutShell>{children}</UserDashboardLayoutShell>
    </UserDashboardAuthGuard>
  );
}