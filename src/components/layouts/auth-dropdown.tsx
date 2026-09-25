"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useTranslations } from "next-intl";

type AuthDropdownProps = {
  className?: string;
};

export function AuthDropdown({ className }: AuthDropdownProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const showToast = useCartToastStore((state) => state.showToast);

  const username = user?.username?.trim() || "user";
  const email = user?.email;

  const t = useTranslations("AuthDropdown");

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!wrapperRef.current) return;

      if (!wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    showToast(t("loggedOut"));
  };

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Open account menu for ${username}`}
        aria-expanded={open}
        className={cn(
          "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-border bg-card text-sm font-medium text-foreground xl:w-auto xl:gap-3 xl:px-4",
          "transition-colors hover:bg-muted"
        )}
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
          <User className="h-4 w-4" />
        </span>

        <span className="hidden max-w-28 truncate xl:inline">@{username}</span>

        <ChevronDown
          className={cn(
            "hidden h-4 w-4 text-muted-foreground transition-transform xl:block",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-[calc(100%+0.75rem)] z-50 w-72 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
          <div className="border-b border-border px-4 py-4">
            <p className="text-sm font-semibold text-foreground">
              @{username}
            </p>

            {email && (
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {email}
              </p>
            )}
          </div>

          <div className="p-2">
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted"
            >
              <LayoutDashboard className="h-4 w-4 text-primary" />
              {t("dashboard")}
            </Link>

            <Link
              href="/dashboard/licenses"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted"
            >
              <BadgeCheck className="h-4 w-4 text-primary" />
              {t("myLicenses")}
            </Link>

            <Link
              href="/dashboard/settings"
              onClick={() => setOpen(false)}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-foreground transition-colors hover:bg-muted"
            >
              <Settings className="h-4 w-4 text-primary" />
              {t("accountSettings")}
            </Link>

            <div className="my-2 h-px bg-border" />

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-red-500 transition-colors hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              {t("logout")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
