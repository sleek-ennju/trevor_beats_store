import Image from "@/components/ui/smart-image";
import { ArrowUpRight } from "lucide-react";

import type { CatalogueTrack } from "@/lib/spotify/catalogue";

type FeaturedProductionsProps = {
  tracks: CatalogueTrack[];
  labels: {
    eyebrow: string;
    title: string;
    description: string;
    listen: string;
    selectedCredit: string;
  };
};

export function FeaturedProductions({
  tracks,
  labels,
}: FeaturedProductionsProps) {
  if (tracks.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border py-20 md:py-28">
      <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">
            {labels.eyebrow}
          </p>
          <h2 className="mt-5 max-w-md font-heading text-4xl font-semibold leading-[0.98] md:text-6xl">
            {labels.title}
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">
            {labels.description}
          </p>
        </div>

        <div className="space-y-16 md:space-y-24">
          {tracks.map((track, index) => (
            <article
              key={track.id}
              className="group grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(15rem,0.7fr)] md:items-end"
            >
              <a
                href={track.spotifyUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`${labels.listen}: ${track.title}`}
                className="relative block aspect-square overflow-hidden rounded-[1.75rem] border border-border bg-surface-2"
              >
                {track.artworkUrl ? (
                  <Image
                    src={track.artworkUrl}
                    alt={`${track.title} by ${track.artistLabel}`}
                    fill
                    className="object-contain transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                    sizes="(max-width: 768px) 100vw, 52vw"
                    priority={index === 0}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-heading text-6xl text-muted-foreground/30">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                )}
              </a>

              <div className="border-t border-border pt-5 md:border-t-0 md:pt-0">
                <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{track.releaseYear}</span>
                </div>
                <h3 className="mt-7 font-heading text-3xl font-semibold leading-tight md:text-4xl">
                  {track.title}
                </h3>
                <p className="mt-2 text-lg text-muted-foreground">
                  {track.artistLabel}
                </p>
                <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                  {track.roles.length > 0
                    ? track.roles.join(" · ")
                    : labels.selectedCredit}
                </p>
                {track.achievement ? (
                  <p className="mt-4 text-sm leading-6 text-muted-foreground">
                    {track.achievement}
                  </p>
                ) : null}
                <a
                  href={track.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-7 inline-flex items-center gap-2 border-b border-foreground/35 pb-1 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  {labels.listen}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
