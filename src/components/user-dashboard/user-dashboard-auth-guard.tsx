"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/store/auth-store";

export function UserDashboardAuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  const t = useTranslations("UserDashboardAuthGuard");

  useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthenticated || !token) {
      router.replace("/login?redirect=/dashboard");
    }
  }, [hasHydrated, isAuthenticated, token, router]);

  if (!hasHydrated || !isAuthenticated || !token) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-3xl border border-primary/15 bg-primary/10">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
        </div>

        <h2 className="mt-6 font-heading text-xl font-semibold text-foreground">
          {t("loadingDashboard")}
        </h2>

        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          {t("verifyingSession")}
        </p>
      </div>
    );
  }

  return <>{children}</>;
}