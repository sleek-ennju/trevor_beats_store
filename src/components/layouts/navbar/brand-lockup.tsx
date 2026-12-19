"use client";

import { Link } from "@/i18n/navigation";
import Image from "@/components/ui/smart-image";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils/utils";

type BrandLockupProps = {
  className?: string;
  priority?: boolean;
};

function useHasHydrated() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function BrandLockup({ className, priority = false }: BrandLockupProps) {
  const { resolvedTheme } = useTheme();
  const hasHydrated = useHasHydrated();

  const logoSrc =
    hasHydrated && resolvedTheme === "light"
      ? "/essentials/trevor_word_black.png"
      : "/essentials/trevor_word_white.png";

  return (
    <Link
      href="/"
      aria-label="Trevor Beats home"
      className={cn("inline-flex items-center", className)}
    >
      <div className="relative h-9 w-31 sm:h-10 sm:w-39 md:h-11 md:w-42">
        <Image
          src={logoSrc}
          alt="Trevor Beats"
          fill
          priority={priority}
          className="object-contain"
          sizes="(max-width: 639px) 124px, (max-width: 768px) 156px, 168px"
        />
      </div>
    </Link>
  );
}
