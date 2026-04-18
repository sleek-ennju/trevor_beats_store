"use client";

import { Menu, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";
import { BrandLockup } from "./brand-lockup";
import { CartButton } from "./cart-button";
import { MobileDrawer } from "./mobile-drawer";
import { NavLinks } from "./nav-links";
import { NavSearch } from "./nav-search";
import { ThemeToggleCompact } from "@/components/ui/theme-toggle-compact";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b border-border",
          "bg-background/92 backdrop-blur supports-backdrop-filter:bg-background/80"
        )}
      >
        <Container size="wide">
          <div className="flex h-[4.9rem] items-center justify-between gap-4">
            {/* Mobile left cluster */}
            <div className="flex items-center gap-3 md:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation"
                className="inline-flex h-10 w-10 items-center justify-center text-white"
              >
                <Menu className="h-7 w-7" />
              </button>

              <BrandLockup />
            </div>

            {/* Desktop left cluster */}
            <div className="hidden md:flex md:items-center md:gap-7">
              <BrandLockup />
              <NavSearch />
            </div>

            {/* Desktop nav */}
            <div className="hidden md:flex md:items-center md:gap-7">
              <NavLinks />
            </div>

            {/* Right cluster */}
            <div className="flex items-center gap-3 md:gap-5">
              <CartButton count={1} />

              <Button className="h-12 min-w-[6.9rem] px-6">Login</Button>

              <div className="hidden md:flex md:items-center md:gap-5">
                <button
                  type="button"
                  aria-label="Change language"
                  className="inline-flex items-center gap-1 text-xl font-medium text-white"
                >
                  <span className="text-base">EN</span>
                  <ChevronDown className="h-4 w-4" />
                </button>

                <ThemeToggleCompact />
              </div>
            </div>
          </div>
        </Container>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}