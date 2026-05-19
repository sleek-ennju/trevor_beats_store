"use client";

import { useRef } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { Download, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils/utils";
import {
  type PreviewTrack,
  usePreviewPlayerStore,
} from "@/store/preview-player-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { recordBeatPlay } from "@/lib/api/beats-api";
import { downloadAudioFile } from "@/lib/utils/download-audio";

type BeatCardProps = {
  id: string;
  slug?: string;
  title: string;
  bpm: number;
  keyLabel: string;
  price: number;
  imageSrc: string;
  href?: string;
  previewSrc: string;
  producer?: string;
  className?: string;
};

export function BeatCard({
  id,
  slug,
  title,
  bpm,
  keyLabel,
  price,
  imageSrc,
  href = "/beats",
  previewSrc,
  producer = "Trevor Beats",
  className,
}: BeatCardProps) {
  const playTrackedRef = useRef(false);

  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
  const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);
  const showToast = useCartToastStore((state) => state.showToast);

  const track: PreviewTrack = {
    id,
    slug: slug ?? id,
    title,
    producer,
    artworkSrc: imageSrc,
    previewSrc,
  };

  const isActive = activeTrack?.id === id;
  const showPause = isActive && isPlaying;

  const handlePreviewClick = () => {
    const shouldRecordPlay = !showPause && !playTrackedRef.current;

    toggleTrack(track);

    if (shouldRecordPlay) {
      playTrackedRef.current = true;
      void recordBeatPlay(id);
    }
  };

  const handleDownload = () => {
    try {
      downloadAudioFile(previewSrc, `${title}-preview.mp3`);

      showToast("Preview download started");
    } catch {
      showToast("Could not download preview");
    }
  };

  return (
    <article
      className={cn(
        "group/card overflow-hidden rounded-(--radius-4) border border-primary/20 bg-card/80",
        "transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-(--shadow-glow-sm)",
        className,
      )}
    >
      <div className="relative">
        <Link
          href={href}
          aria-label={`Open beat details for ${title}`}
          className="block focus-visible:outline-none"
        >
          <div className="relative aspect-[1.06/1] overflow-hidden">
            <Image
              src={imageSrc}
              alt={`${title} cover art`}
              fill
              className="object-cover transition-transform duration-500 group-hover/card:scale-[1.05]"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            />

            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/10 to-transparent" />

            <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover/card:bg-black/20" />
          </div>
        </Link>

        <div className="absolute inset-0 z-10 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePreviewClick}
            aria-label={`${showPause ? "Pause" : "Play"} preview for ${title}`}
            className={cn(
              "inline-flex h-14 w-14 items-center justify-center rounded-full",
              "border border-white/15 bg-black/45 text-white backdrop-blur-md",
              "transition-all duration-300 hover:scale-[1.04] hover:bg-primary hover:text-white",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
              "opacity-100 md:opacity-0 md:group-hover/card:opacity-100",
              isActive && "bg-primary text-white opacity-100 md:opacity-100",
            )}
          >
            {showPause ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
          </button>

          <button
            type="button"
            onClick={handleDownload}
            aria-label={`Download preview for ${title}`}
            className={cn(
              "inline-flex h-12 w-12 items-center justify-center rounded-full",
              "border border-white/15 bg-black/45 text-white backdrop-blur-md",
              "transition-all duration-300 hover:scale-[1.04] hover:bg-primary hover:text-white",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
              "opacity-100 md:opacity-0 md:group-hover/card:opacity-100",
            )}
          >
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              className="focus-visible:outline-none"
              aria-label={`Open beat details for ${title}`}
            >
              <h3 className="truncate font-heading text-sm font-semibold text-foreground transition-colors group-hover/card:text-primary md:text-base">
                {title}
              </h3>
            </Link>

            <p className="mt-1 text-[0.72rem] uppercase tracking-[0.05em] text-muted-foreground md:text-xs">
              {bpm} BPM • {keyLabel}
            </p>
          </div>

          <p className="shrink-0 text-sm font-semibold text-primary/90 md:text-base">
            ${price.toFixed(2)}
          </p>
        </div>

        <Link
          href={href}
          aria-label={`Get license for ${title}`}
          className="block"
        >
          <Button
            variant="outline"
            className={cn(
              "h-9 w-full rounded-(--radius-3)",
              "border-primary/50 bg-transparent text-primary",
              "hover:bg-primary/15 hover:text-primary",
            )}
          >
            Get License
          </Button>
        </Link>
      </div>
    </article>
  );
}
