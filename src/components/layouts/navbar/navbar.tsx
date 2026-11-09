"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Link } from "@/i18n/navigation";


import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { ThemeToggleCompact } from "@/components/ui/theme-toggle-compact";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils/utils";
import { BrandLockup } from "./brand-lockup";
import { CartButton } from "./cart-button";
import { NavLinks } from "./nav-links";
import { NavSearch } from "./nav-search";
import { useAuthStore } from "@/store/auth-store";
import { AuthDropdown } from "../auth-dropdown"; 
import { LanguageSwitcher } from "../language-switcher";

const MobileDrawer = dynamic(() =>
  import("./mobile-drawer").then((module) => module.MobileDrawer)
);


export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const t = useTranslations("Navbar");
  
  

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b border-border",
          "bg-background/92 backdrop-blur supports-backdrop-filter:bg-background/80",
        )}
      >
        <Container size="wide">
          <div className="flex h-[4.9rem] items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-2 sm:gap-3 xl:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label={t("openMenu")}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation"
                className="inline-flex h-10 w-10 items-center justify-center text-foreground"
              >
                <div className="group relative h-5 w-6 cursor-pointer">
                  <span className="absolute top-0 h-0.5 w-full bg-foreground transition-all duration-300 group-hover:w-4" />
                  <span className="absolute top-1/2 h-0.5 w-4 -translate-y-1/2 bg-foreground transition-all duration-300 group-hover:w-full" />
                  <span className="absolute bottom-0 h-0.5 w-full bg-foreground transition-all duration-300 group-hover:w-5" />
                </div>
              </button>

              <BrandLockup />
            </div>

            <div className="hidden xl:flex xl:items-center xl:gap-5 2xl:gap-6">
              <BrandLockup />
              <NavSearch />
            </div>

            <div className="hidden xl:flex xl:items-center xl:gap-6">
              <NavLinks />
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-4">
              <CartButton />

              {isAuthenticated ? (
                  <AuthDropdown />
                ) : (
                  <Link href="/login" className="inline-block">
                    <Button className="h-11 min-w-[5.75rem] px-4 sm:h-12 sm:min-w-[6.9rem] sm:px-6">
                      {t("login")}
                    </Button>
                  </Link>
                )
              }

              <div className="hidden xl:flex xl:items-center xl:gap-4">
                <LanguageSwitcher />
                <ThemeToggleCompact />
              </div>
            </div>
          </div>
        </Container>
      </header>

      {mobileOpen ? (
        <MobileDrawer onClose={() => setMobileOpen(false)} />
      ) : null}
    </>
  );
}
