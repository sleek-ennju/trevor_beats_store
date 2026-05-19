"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ThemeToggleCompact } from "@/components/ui/theme-toggle-compact";
import { BrandLockup } from "./brand-lockup";
import { NavLinks } from "./nav-links";
import { cn } from "@/lib/utils/utils";
import { LanguageSwitcher } from "../language-switcher";
import { useTranslations } from "next-intl";

type MobileDrawerProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {

  const t = useTranslations("Navbar");

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label={t("closeMenuOverlay")}
            className="fixed inset-0 z-79 bg-black/55"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            id="mobile-navigation"
            aria-label={t("mobileMenu")}
            className={cn(
              "fixed left-0 top-0 z-80 flex h-dvh w-[86%] max-w-98 flex-col",
              "border-r border-border bg-background px-5 pb-8 pt-5"
            )}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-10 flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                aria-label={t("closeMenu")}
                className="inline-flex h-10 w-10 items-center justify-center text-foreground"
              >
                <X className="h-7 w-7" />
              </button>

              <BrandLockup className="scale-[0.95] origin-left" />
            </div>

            <div className="flex-1">
              <NavLinks mobile onNavigate={onClose} />

              <div className="mt-14 mb-2 border-t border-border" />
            </div>

            <div className="space-y-4 pt-8">
              <div className="flex items-center gap-3">
                
                <LanguageSwitcher />
                <ThemeToggleCompact />
              </div>

              <Button className="w-full justify-center">{t("login")}</Button>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}