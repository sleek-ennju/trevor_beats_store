"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Image from "@/components/ui/smart-image";
import { Link } from "@/i18n/navigation";
import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import type { Beat } from "@/types/beat";
import { recordBeatPlay } from "@/lib/api/beats-api";
import { usePreviewPlayerStore } from "@/store/preview-player-store";

type HeroPlayerCardProps = {
  beat: Beat | null;
  className?: string;
};

const bars = [
  { h: "h-7", tone: "bg-primary/70" },
  { h: "h-12", tone: "bg-primary" },
  { h: "h-16", tone: "bg-white/80" },
  { h: "h-10", tone: "bg-primary" },
  { h: "h-14", tone: "bg-white/80" },
  { h: "h-6", tone: "bg-primary/85" },
  { h: "h-12", tone: "bg-white/85" },
  { h: "h-16", tone: "bg-primary" },
  { h: "h-8", tone: "bg-white/80" },
];

export function HeroPlayerCard({ beat, className }: HeroPlayerCardProps) {
  const reduceMotion = useReducedMotion();
  const playTrackedRef = useRef(false);

  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
  const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);

  const isActive = Boolean(beat && activeTrack?.slug === beat.slug);
  const showPause = isActive && isPlaying;

  const handlePlay = () => {
    if (!beat) return;

    const shouldRecordPlay = !showPause && !playTrackedRef.current;

    toggleTrack({
      id: beat.id,
      slug: beat.slug,
      title: beat.title,
      producer: "Trevor Beats",
      artworkSrc: beat.image,
      previewSrc: beat.audioUrl,
    });

    if (shouldRecordPlay) {
      playTrackedRef.current = true;
      void recordBeatPlay(beat.id);
    }
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, x: 24, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
      className={cn(
        "relative w-full max-w-90 overflow-hidden rounded-6",
        "border border-white/10 bg-white/10 p-5 backdrop-blur-xl",
        "shadow-[0_10px_40px_rgba(0,0,0,0.35)] dark:shadow-[0_10px_50px_rgba(0,0,0,0.6)]",
        "before:absolute before:inset-0 before:bg-green-500/5 before:blur-2xl",
        isActive &&
          "border-primary/35 shadow-[0_10px_60px_rgba(30,166,84,0.22)]",
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-white/8 via-transparent to-primary/10" />

      <motion.div
        aria-hidden="true"
        className="absolute -right-10 -top-10 h-28 w-28 rounded-full bg-primary/10 blur-3xl"
        animate={
          reduceMotion
            ? { opacity: 0.22 }
            : {
                opacity: isActive ? [0.22, 0.42, 0.26] : [0.18, 0.34, 0.22],
                scale: [0.96, 1.08, 1],
              }
        }
        transition={{
          duration: 2.4,
          repeat: reduceMotion ? 0 : Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between gap-4">
          <Link
            href={beat ? `/beats/${beat.slug}` : "/beats"}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-(--radius-3)">
              <Image
                src={beat?.image ?? "/essentials/hero-beat-cover.png"}
                alt={
                  beat ? `${beat.title} cover art` : "Trevor Beats cover art"
                }
                fill
                className={cn(
                  "object-cover transition-transform duration-500",
                  isActive && isPlaying && "scale-110",
                )}
                sizes="48px"
              />
            </div>

            <div className="min-w-0">
              <p className="truncate font-heading text-lg font-semibold text-white">
                {beat?.title ?? "Latest Beat Loading"}
              </p>

              <p className="truncate text-sm text-white/70">
                {beat
                  ? `${beat.bpm} BPM · ${beat.genre}`
                  : "Premium Trevor Beats"}
              </p>
            </div>
          </Link>

          <button
            type="button"
            aria-label={
              beat
                ? `${showPause ? "Pause" : "Play"} ${beat.title} preview`
                : "Beat unavailable"
            }
            onClick={handlePlay}
            disabled={!beat}
            className={cn(
              "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full",
              "bg-primary text-white transition-transform duration-200 hover:scale-[1.03]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
              !beat && "cursor-not-allowed opacity-60",
            )}
          >
            {showPause ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
          </button>
        </div>

        <div className="mt-6">
          <div
            className="flex items-end justify-between gap-2"
            aria-hidden="true"
          >
            {bars.map((bar, index) => (
              <motion.span
                key={index}
                className={cn("block w-3 rounded-full sm:w-4", bar.h, bar.tone)}
                animate={
                  reduceMotion
                    ? undefined
                    : isActive && isPlaying
                      ? {
                          scaleY: [0.55, 1.12, 0.72, 1],
                          opacity: [0.78, 1, 0.85, 1],
                        }
                      : {
                          y: [0, -1.5, 0],
                          opacity: [0.82, 0.96, 0.82],
                        }
                }
                transition={{
                  duration: isActive && isPlaying ? 0.75 : 1.35,
                  delay: index * 0.05,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }}
                style={{ transformOrigin: "bottom" }}
              />
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-[0.7rem] text-white/65">
            <span>{isActive && isPlaying ? "Playing" : "Preview"}</span>
            <span>{beat?.duration ?? "00:00"}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
