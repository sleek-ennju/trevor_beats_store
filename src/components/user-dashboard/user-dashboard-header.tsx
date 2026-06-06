"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";

import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";

type UserDashboardHeaderProps = {
  onOpenMobileNav: () => void;
};

export function UserDashboardHeader({
  onOpenMobileNav,
}: UserDashboardHeaderProps) {
  const user = useAuthStore((state) => state.user);
  const cartItems = useCartStore((state) => state.items);

  const t = useTranslations("UserDashboardHeader");

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : "TB";

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 px-4 py-4 backdrop-blur-xl md:px-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground lg:hidden"
          aria-label={t("openNavigation")}
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {t("eyebrow")}
          </p>

          <h1 className="mt-1 truncate font-heading text-lg font-semibold text-foreground">
            {t("welcome")}, {user?.username || t("customer")}
          </h1>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-border bg-card text-muted-foreground transition-colors hover:text-primary"
            aria-label={t("openCart")}
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>

            {cartItems.length > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.65rem] font-bold text-white">
                {cartItems.length}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-3 rounded-2xl border border-border bg-card px-3 py-2 sm:flex">
            <div className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.username || t("customer")}
              </p>

              <p className="truncate text-xs text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}