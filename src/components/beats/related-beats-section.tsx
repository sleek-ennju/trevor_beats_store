"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils/utils";
import { BeatCard } from "@/components/beats/beat-card";

type RelatedBeat = {
  id: string;
  slug: string;
  title: string;
  price: number;
  bpm: number;
  keyLabel: string;
  imageSrc: string;
  previewSrc: string;
  href: string;
};

type RelatedBeatsSectionProps = {
  beats: RelatedBeat[];
  className?: string;
};

export function RelatedBeatsSection({
  beats,
  className,
}: RelatedBeatsSectionProps) {
  const t = useTranslations("RelatedBeatsSection");

  return (
    <section
      className={cn(
        "overflow-hidden rounded-(--radius-4) border border-border bg-card/80",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border bg-card px-5 py-4">
        <h2 className="font-heading text-2xl font-semibold text-foreground">
          {t("title")}
        </h2>

        <div className="hidden items-center gap-2 md:flex">
          <button
            type="button"
            aria-label={t("previous")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label={t("next")}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-foreground/70 transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="px-4 py-5 md:px-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {beats.map((beat) => (
            <BeatCard
              key={beat.id}
              id={beat.id}
              slug={beat.slug}
              title={beat.title}
              price={beat.price}
              bpm={beat.bpm}
              keyLabel={beat.keyLabel}
              imageSrc={beat.imageSrc}
              previewSrc={beat.previewSrc}
              href={beat.href}
            />
          ))}
        </div>
      </div>
    </section>
  );
}