"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { buildBeatsSearchParams } from "@/lib/beats/filter-query";

type NavSearchProps = {
  className?: string;
};

export function NavSearch({ className }: NavSearchProps) {
  const t = useTranslations("NavSearch");
  const router = useRouter();

  const [search, setSearch] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const cleanSearch = search.trim();

    if (!cleanSearch) {
      router.push("/beats");
      return;
    }

    const params = buildBeatsSearchParams(cleanSearch, {});

    router.push(`/beats?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("relative w-full max-w-60 xl:max-w-64", className)}
    >
      <label htmlFor="nav-search" className="sr-only">
        {t("label")}
      </label>

      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />

      <input
        id="nav-search"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t("placeholder")}
        className={cn(
          "h-11 w-full rounded-(--radius-4) border border-border bg-muted/80",
          "pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground",
          "outline-none transition-colors",
          "focus:border-primary/50 focus:ring-2 focus:ring-primary/20"
        )}
      />
    </form>
  );
}