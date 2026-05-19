"use client";

import { Link } from "@/i18n/navigation";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils/utils";
import { removeLocaleFromPath } from "@/lib/utils/remove-locale-from-path";

const navItems = [
  { labelKey: "beats", href: "/beats" },
  { labelKey: "services", href: "/services" },
  { labelKey: "studioBooking", href: "/services/studio-booking" },
  // { labelKey: "promotion", href: "/services/music-promotion" },
  { labelKey: "signup", href: "/signup" },
] as const;

type NavLinksProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

export function NavLinks({ mobile = false, onNavigate }: NavLinksProps) {
  const t = useTranslations("Navbar");
  const pathname = usePathname();
  const cleanPathname = removeLocaleFromPath(pathname);

  return (
    <nav aria-label={mobile ? t("mobileNavigation") : t("primaryNavigation")}>
      <ul
        className={cn(
          mobile ? "flex flex-col gap-7" : "flex items-center gap-6 xl:gap-7"
        )}
      >
        {navItems.map((item) => {
         const isActive =
          cleanPathname === item.href ||
          cleanPathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "relative inline-flex whitespace-nowrap font-sans text-[1.05rem] font-medium leading-none transition-colors",
                  mobile
                    ? "text-foreground"
                    : isActive
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="relative pb-2">
                  {t(item.labelKey)}

                  {!mobile && isActive && (
                    <motion.span
                      layoutId="navbar-active-link"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-foreground"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 34,
                        mass: 0.7,
                      }}
                    />
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}