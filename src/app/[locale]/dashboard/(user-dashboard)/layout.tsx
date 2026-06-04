import { UserDashboardLayoutShell } from "@/components/user-dashboard/user-dashboard-layout-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <UserDashboardLayoutShell>{children}</UserDashboardLayoutShell>;
}