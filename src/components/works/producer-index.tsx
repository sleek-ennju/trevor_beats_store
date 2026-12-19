"use client";

import Image from "@/components/ui/smart-image";
import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { SiSpotify } from "react-icons/si";

import type { CatalogueTrack } from "@/lib/spotify/catalogue";
import { cn } from "@/lib/utils/utils";

type ProducerIndexLabels = {
  eyebrow: string;
  title: string;
  description: string;
  searchPlaceholder: string;
  all: string;
  selectedCredit: string;
  noResults: string;
  openRecord: string;
  listenOnSpotify: string;
  close: string;
  album: string;
  role: string;
  year: string;
};

type ProducerIndexProps = {
  tracks: CatalogueTrack[];
  labels: ProducerIndexLabels;
};

export function ProducerIndex({ tracks, labels }: ProducerIndexProps) {
  const [query, setQuery] = useState("");
  const [activeRole, setActiveRole] = useState("all");
  const [activeTrackId, setActiveTrackId] = useState(tracks[0]?.id ?? null);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  const roles = useMemo(
    () => Array.from(new Set(tracks.flatMap((track) => track.roles))).sort(),
    [tracks]
  );

  const filteredTracks = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    return tracks.filter((track) => {
      const matchesRole =
        activeRole === "all" || track.roles.includes(activeRole);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        `${track.title} ${track.artistLabel} ${track.album}`
          .toLocaleLowerCase()
          .includes(normalizedQuery);

      return matchesRole && matchesQuery;
    });
  }, [activeRole, query, tracks]);

  const activeTrack =
    filteredTracks.find((track) => track.id === activeTrackId) ??
    filteredTracks[0] ??
    null;
  const selectedTrack =
    tracks.find((track) => track.id === selectedTrackId) ?? null;

  useEffect(() => {
    if (!selectedTrack) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedTrackId(null);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedTrack]);

  return (
    <section id="producer-index" className="border-t border-border py-20 md:py-28">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">
            {labels.eyebrow}
          </p>
          <div className="mt-4 flex flex-col gap-5 border-b border-border pb-9 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="font-heading text-4xl font-semibold leading-none md:text-6xl">
                {labels.title}
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
                {labels.description}
              </p>
            </div>
            <p className="shrink-0 font-heading text-2xl text-muted-foreground">
              {String(tracks.length).padStart(2, "0")}
            </p>
          </div>

          <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex max-w-full gap-2 overflow-x-auto pb-1">
              {["all", ...roles].map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setActiveRole(role)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors",
                    activeRole === role
                      ? "border-primary bg-primary text-white"
                      : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                  )}
                >
                  {role === "all" ? labels.all : role}
                </button>
              ))}
            </div>

            <label className="flex min-w-0 items-center gap-3 border-b border-border pb-2 sm:w-64">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span className="sr-only">{labels.searchPlaceholder}</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={labels.searchPlaceholder}
                className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </label>
          </div>

          <div className="mt-8">
            {filteredTracks.length > 0 ? (
              filteredTracks.map((track, filteredIndex) => (
                <button
                  key={track.id}
                  type="button"
                  onMouseEnter={() => setActiveTrackId(track.id)}
                  onFocus={() => setActiveTrackId(track.id)}
                  onClick={() => setSelectedTrackId(track.id)}
                  aria-label={`${labels.openRecord}: ${track.title}`}
                  className={cn(
                    "group grid w-full grid-cols-[3rem_3.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-border py-4 text-left transition-colors md:grid-cols-[4rem_3.5rem_minmax(0,1.25fr)_minmax(0,0.9fr)_8rem_4rem_1rem] md:gap-5 md:py-5",
                    activeTrack?.id === track.id
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span className="text-xs tabular-nums tracking-[0.16em]">
                    {String(filteredIndex + 1).padStart(3, "0")}
                  </span>

                  <span className="relative block aspect-square overflow-hidden rounded-lg bg-surface-2">
                    {track.artworkUrl ? (
                      <Image
                        src={track.artworkUrl}
                        alt=""
                        fill
                        className="object-contain"
                        sizes="56px"
                      />
                    ) : null}
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate font-heading text-base font-semibold text-foreground md:text-lg">
                      {track.title}
                    </span>
                    <span className="mt-1 block truncate text-sm md:hidden">
                      {track.artistLabel}
                    </span>
                  </span>

                  <span className="hidden truncate text-sm md:block">
                    {track.artistLabel}
                  </span>
                  <span className="hidden text-xs font-semibold uppercase tracking-[0.12em] md:block">
                    {track.roles.length > 0
                      ? track.roles.join(" · ")
                      : labels.selectedCredit}
                  </span>
                  <span className="text-right text-xs tabular-nums">
                    {track.releaseYear}
                  </span>
                  <ArrowUpRight className="hidden h-4 w-4 justify-self-end transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:block" />
                </button>
              ))
            ) : (
              <div className="border-b border-border py-16 text-center text-sm text-muted-foreground">
                {labels.noResults}
              </div>
            )}
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-border bg-surface-2">
              {activeTrack?.artworkUrl ? (
                <Image
                  key={activeTrack.id}
                  src={activeTrack.artworkUrl}
                  alt={`${activeTrack.title} by ${activeTrack.artistLabel}`}
                  fill
                  className="object-contain"
                  sizes="432px"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm uppercase tracking-[0.2em] text-muted-foreground">
                  Trevor Beats
                </div>
              )}
            </div>
            {activeTrack ? (
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="font-heading text-xl font-semibold">
                    {activeTrack.title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {activeTrack.artistLabel}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {activeTrack.releaseYear}
                </span>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      {selectedTrack ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm md:items-center md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={selectedTrack.title}
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) {
              setSelectedTrackId(null);
            }
          }}
        >
          <div className="relative max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-t-[2rem] border border-border bg-background p-5 shadow-2xl md:rounded-[2rem] md:p-8">
            <button
              type="button"
              onClick={() => setSelectedTrackId(null)}
              aria-label={labels.close}
              className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background/90 text-foreground backdrop-blur transition-colors hover:border-primary hover:text-primary"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid gap-7 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-10">
              <div className="relative aspect-square overflow-hidden rounded-2xl border border-border bg-surface-2">
                {selectedTrack.artworkUrl ? (
                  <Image
                    src={selectedTrack.artworkUrl}
                    alt={`${selectedTrack.title} by ${selectedTrack.artistLabel}`}
                    fill
                    className="object-contain"
                    sizes="(max-width: 768px) 100vw, 420px"
                  />
                ) : null}
              </div>

              <div className="flex min-w-0 flex-col justify-center">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                  {selectedTrack.roles.length > 0
                    ? selectedTrack.roles.join(" · ")
                    : labels.selectedCredit}
                </p>
                <h3 className="mt-4 max-w-xl font-heading text-4xl font-semibold leading-[1.02] md:text-6xl">
                  {selectedTrack.title}
                </h3>
                <p className="mt-3 text-lg text-muted-foreground md:text-xl">
                  {selectedTrack.artistLabel}
                </p>

                <dl className="mt-8 grid grid-cols-2 gap-5 border-y border-border py-5 text-sm">
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {labels.album}
                    </dt>
                    <dd className="mt-2 font-medium">{selectedTrack.album}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                      {labels.year}
                    </dt>
                    <dd className="mt-2 font-medium">
                      {selectedTrack.releaseYear}
                    </dd>
                  </div>
                </dl>

                {selectedTrack.behindTheRecord ? (
                  <p className="mt-6 text-sm leading-7 text-muted-foreground">
                    {selectedTrack.behindTheRecord}
                  </p>
                ) : null}

                <iframe
                  title={`${selectedTrack.title} Spotify player`}
                  src={`https://open.spotify.com/embed/track/${selectedTrack.id}?utm_source=generator&theme=0`}
                  width="100%"
                  height="152"
                  loading="lazy"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  className="mt-7 rounded-xl border-0"
                />

                <a
                  href={selectedTrack.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#1DB954] px-5 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                >
                  <SiSpotify className="h-5 w-5" />
                  {labels.listenOnSpotify}
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
