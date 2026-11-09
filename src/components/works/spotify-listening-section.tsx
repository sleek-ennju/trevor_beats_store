import { ArrowUpRight } from "lucide-react";
import { SiSpotify } from "react-icons/si";

type SpotifyListeningSectionProps = {
  playlistId: string;
  playlistUrl: string;
  labels: {
    eyebrow: string;
    title: string;
    description: string;
    openPlaylist: string;
  };
};

export function SpotifyListeningSection({
  playlistId,
  playlistUrl,
  labels,
}: SpotifyListeningSectionProps) {
  return (
    <section className="border-t border-border py-20 md:py-28">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-16">
        <div>
          <div className="flex items-center gap-3 text-primary">
            <SiSpotify className="h-5 w-5" />
            <p className="text-xs font-semibold uppercase tracking-[0.22em]">
              {labels.eyebrow}
            </p>
          </div>
          <h2 className="mt-5 max-w-lg font-heading text-4xl font-semibold leading-[1.02] md:text-6xl">
            {labels.title}
          </h2>
          <p className="mt-6 max-w-lg text-base leading-7 text-muted-foreground">
            {labels.description}
          </p>
          <a
            href={playlistUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 border-b border-foreground/30 pb-1 text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
          >
            {labels.openPlaylist}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="rounded-[2rem] border border-border bg-card p-3 shadow-[0_24px_80px_rgba(0,0,0,0.12)] md:p-5">
          <iframe
            title="Trevor Beats Spotify playlist"
            src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`}
            width="100%"
            height="352"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            className="block min-w-[280px] rounded-2xl border-0"
          />
        </div>
      </div>
    </section>
  );
}
