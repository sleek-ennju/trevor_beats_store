"use client";

import Image from "next/image";
import { Heart, Pause, Play, Share2 } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import { Download } from "lucide-react";



type BeatHeaderProps = {
  title: string;
  producer: string;
  artworkSrc: string;
  playCount: number;
  likeCount: number;
  isPlaying?: boolean;
  onPlay?: () => void;
  onLike?: () => void;
  // onAddToPlaylist?: () => void;
  onDownload?: () => void;
  onShare?: () => void;
  className?: string;
};

export function BeatHeader({
  title,
  producer,
  artworkSrc,
  playCount,
  likeCount,
  isPlaying = false,
  onPlay,
  onLike,
  // onAddToPlaylist,
  onDownload,
  onShare,
  className,
}: BeatHeaderProps) {
  
  
  return (
    <section
      className={cn(
        "rounded-(--radius-4) border border-border bg-card/80 p-4 md:p-5",
        className
      )}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-(--radius-3)">
            <Image
              src={artworkSrc}
              alt={`${title} artwork`}
              fill
              className="object-cover"
              sizes="96px"
              priority
            />
          </div>

          <div className="min-w-0">
            <h1 className="truncate font-heading text-2xl font-semibold text-foreground md:text-3xl">
              {title}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground md:text-base">
              {producer}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-foreground">
              <button
                type="button"
                onClick={onPlay}
                aria-label={`${isPlaying ? "Pause" : "Play"} ${title}`}
                className="inline-flex items-center justify-center rounded-full border border-border p-0 text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center">
                  {isPlaying ? (
                    <Pause className="h-5 w-5 fill-current" />
                  ) : (
                    <Play className="h-5 w-5 fill-current" />
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={onLike}
                aria-label={`Like ${title}`}
                className="inline-flex items-center gap-1.5 text-sm transition-colors hover:text-primary"
              >
                <Heart className="h-5 w-5" />
                <span>{likeCount}</span>
              </button>

              {/* <button
                type="button"
                onClick={onAddToPlaylist}
                aria-label={`Add ${title} to playlist`}
                className="inline-flex items-center justify-center text-foreground transition-colors hover:text-primary"
              >
                <ListMusic className="h-5 w-5" />
              </button> */}

              <button
                type="button"
                onClick={onShare}
                aria-label={`Share ${title}`}
                className="inline-flex items-center justify-center text-foreground transition-colors hover:text-primary"
              >
                <Share2 className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={onDownload}
                aria-label="Download preview"
                className="inline-flex h-11 w-11 items-center justify-center  bg-card text-foreground transition-all duration-200 hover:border-primary hover:text-primary active:scale-95"
              >
                <Download className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground md:pt-1">
          <Play className="h-4 w-4 fill-current" />
          <span>{playCount} Plays</span>
        </div>
      </div>
    </section>
  );
}