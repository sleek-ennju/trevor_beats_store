"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "@/i18n/navigation";
import { Loader2 } from "lucide-react";

import { useAdminAuthStore } from "@/store/admin-auth-store";

type AdminAuthGuardProps = {
  children: ReactNode;
};

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const router = useRouter();

  const admin = useAdminAuthStore((state) => state.admin);
  const token = useAdminAuthStore((state) => state.token);
  const isAuthenticated = useAdminAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAdminAuthStore((state) => state.hasHydrated);

  const isAdmin = admin?.roles === "admin";
  const canAccessAdmin = Boolean(isAuthenticated && token && isAdmin);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!canAccessAdmin) {
      router.replace("/admin/login");
    }
  }, [hasHydrated, canAccessAdmin, router]);

  if (!hasHydrated || !canAccessAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-slate-950 dark:text-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />

          <p className="text-sm text-slate-500 dark:text-white/45">
            Verifying admin access...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}