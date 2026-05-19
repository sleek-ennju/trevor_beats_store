"use client";

import { Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

import { cn } from "@/lib/utils/utils";

type LanguageSwitcherProps = {
  className?: string;
};

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();

  const currentLocale = pathname.startsWith("/fr") ? "fr" : "en";
  const nextLocale = currentLocale === "en" ? "fr" : "en";

  const pathWithoutLocale = pathname.replace(/^\/(en|fr)(?=\/|$)/, "");
  const nextPath = `/${nextLocale}${pathWithoutLocale || ""}`;

  return (
    <button
      type="button"
      onClick={() => router.replace(nextPath)}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted",
        className
      )}
    >
      <Languages className="h-4 w-4 text-primary" />
      {currentLocale === "en" ? "FR" : "EN"}
    </button>
  );
}