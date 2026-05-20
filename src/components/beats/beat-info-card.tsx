"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils/utils";

type BeatInfoCardProps = {
  genre: string;
  duration: string;
  musicalKey: string;
  tempo: string;
  className?: string;
};

export function BeatInfoCard({
  genre,
  duration,
  musicalKey,
  tempo,
  className,
}: BeatInfoCardProps) {
  const t = useTranslations("BeatInfoCard");

  return (
    <section
      className={cn(
        "overflow-hidden rounded-(--radius-4) border border-border bg-card/80",
        className
      )}
    >
      <div className="border-b border-border bg-card px-5 py-4">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          {t("title")}
        </h2>
      </div>

      <div className="space-y-5 px-5 py-5">
        <div>
          <h3 className="text-sm font-medium text-foreground">
            {t("genre")}
          </h3>
          <p className="mt-2 text-lg text-primary">{genre}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground">
            {t("duration")}
          </h3>
          <p className="mt-2 text-lg text-foreground">{duration}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground">
            {t("key")}
          </h3>
          <p className="mt-2 text-lg text-foreground">{musicalKey}</p>
        </div>

        <div>
          <h3 className="text-sm font-medium text-foreground">
            {t("tempo")}
          </h3>
          <p className="mt-2 text-lg text-foreground">{tempo}</p>
        </div>
      </div>
    </section>
  );
}