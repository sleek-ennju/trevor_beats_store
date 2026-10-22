"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { Loader2 } from "lucide-react";

import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import {
  ADMIN_SESSION_EXPIRED_EVENT,
  restoreAdminSessionDraft,
  saveAdminSessionDraft,
} from "@/lib/auth/admin-session-recovery";

type AdminAuthGuardProps = {
  children: ReactNode;
};

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const handlingExpiry = useRef(false);
  const notifiedAboutFiles = useRef(false);

  const admin = useAdminAuthStore((state) => state.admin);
  const token = useAdminAuthStore((state) => state.token);
  const isAuthenticated = useAdminAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAdminAuthStore((state) => state.hasHydrated);
  const clearSession = useAdminAuthStore((state) => state.clearSession);
  const showToast = useCartToastStore((state) => state.showToast);

  const isAdmin = admin?.roles === "admin";
  const canAccessAdmin = Boolean(isAuthenticated && token && isAdmin);

  useEffect(() => {
    const handleExpiredSession = () => {
      if (handlingExpiry.current) return;
      handlingExpiry.current = true;

      const returnTo = `${pathname}${window.location.search}`;
      saveAdminSessionDraft(returnTo);
      clearSession();
      showToast("Your admin session expired. Please sign in again.");

      router.replace(
        `/admin/login?reason=session-expired&redirect=${encodeURIComponent(returnTo)}`
      );
    };

    window.addEventListener(ADMIN_SESSION_EXPIRED_EVENT, handleExpiredSession);

    return () => {
      window.removeEventListener(
        ADMIN_SESSION_EXPIRED_EVENT,
        handleExpiredSession
      );
    };
  }, [clearSession, pathname, router, showToast]);

  useEffect(() => {
    if (!canAccessAdmin) return;

    const currentRoute = `${pathname}${window.location.search}`;
    const restore = () => {
      const result = restoreAdminSessionDraft(currentRoute);

      if (result.fileInputCount > 0 && !notifiedAboutFiles.current) {
        notifiedAboutFiles.current = true;
        showToast(
          `Draft restored. Please reselect ${result.fileInputCount} file${
            result.fileInputCount === 1 ? "" : "s"
          } before continuing.`
        );
      }
    };

    restore();

    const observer = new MutationObserver(restore);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, [canAccessAdmin, pathname, showToast]);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!canAccessAdmin && !handlingExpiry.current) {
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
