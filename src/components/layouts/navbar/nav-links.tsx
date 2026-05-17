"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/utils";

const navItems = [
  { label: "Beats", href: "/beats" },
  { label: "Services", href: "/services" },
  { label: "Studio Booking", href: "/services/studio-booking" },
  { label: "Promotion", href: "/services/music-promotion" },
  { label: "Signup", href: "/signup" },
];

type NavLinksProps = {
  mobile?: boolean;
  onNavigate?: () => void;
};

export function NavLinks({ mobile = false, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={mobile ? "Mobile navigation" : "Primary navigation"}>
      <ul
        className={cn(
          mobile ? "flex flex-col gap-7" : "flex items-center gap-6 xl:gap-7"
        )}
      >
        {navItems.map((item) => {
          const isActive = pathname === item.href;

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
                  {item.label}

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