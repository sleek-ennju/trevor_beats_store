"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggleCompact } from "@/components/ui/theme-toggle-compact";
import { BrandLockup } from "./brand-lockup";
import { NavLinks } from "./nav-links";
import { cn } from "@/lib/utils/utils";
import { LanguageSwitcher } from "../language-switcher";
import { useTranslations } from "next-intl";

type MobileDrawerProps = {
  onClose: () => void;
};

export function MobileDrawer({ onClose }: MobileDrawerProps) {
  const t = useTranslations("Navbar");
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;

    closingRef.current = true;
    setClosing(true);
    closeTimerRef.current = setTimeout(() => onCloseRef.current(), 220);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, [requestClose]);

  return (
    <>
      <button
        type="button"
        aria-label={t("closeMenuOverlay")}
        className={cn(
          "fixed inset-0 z-79 bg-black/55",
          closing ? "animate-nav-overlay-out" : "animate-nav-overlay-in"
        )}
        onClick={requestClose}
      />

      <aside
        id="mobile-navigation"
        aria-label={t("mobileMenu")}
        className={cn(
          "fixed left-0 top-0 z-80 flex h-dvh w-[86%] max-w-98 flex-col",
          "border-r border-border bg-background px-5 pb-8 pt-5",
          closing ? "animate-nav-drawer-out" : "animate-nav-drawer-in"
        )}
      >
        <div className="mb-10 flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={requestClose}
            aria-label={t("closeMenu")}
            className="inline-flex h-10 w-10 items-center justify-center text-foreground"
          >
            <X className="h-7 w-7" />
          </button>

          <BrandLockup className="origin-left scale-[0.95]" />
        </div>

        <div className="flex-1">
          <NavLinks mobile onNavigate={requestClose} />

          <div className="mb-2 mt-14 border-t border-border" />
        </div>

        <div className="space-y-4 pt-8">
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <ThemeToggleCompact />
          </div>

          <Button className="w-full justify-center">{t("login")}</Button>
        </div>
      </aside>
    </>
  );
}
