"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/utils";

const navItems = [
  { label: "Beats", href: "/beats" },
  { label: "Services", href: "/services" },
  { label: "Studio Booking", href: "/booking" },
  { label: "Promotion", href: "/promotion" },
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
                    ? "text-white"
                    : isActive
                    ? "text-white"
                    : "text-muted-foreground hover:text-white"
                )}
                aria-current={isActive ? "page" : undefined}
              >
                {item.label}

                {!mobile && (
                  <span
                    className={cn(
                      "absolute -bottom-2 left-0 h-0.5 bg-white transition-all duration-200",
                      isActive ? "w-full" : "w-0"
                    )}
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}