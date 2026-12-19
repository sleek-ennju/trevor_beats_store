"use client";


import Image from "@/components/ui/smart-image";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils/utils";
import {
  type PreviewTrack,
  usePreviewPlayerStore,
} from "@/store/preview-player-store";
import { useCartToastStore } from "@/store/cart-toast-store";

import { useRef, useState } from "react";
import { ArrowDownToLine, Loader2, Pause, Play } from "lucide-react";

import { Link, useRouter } from "@/i18n/navigation";
import { useAuthStore } from "@/store/auth-store";
import { downloadFreeMp3Beat, recordBeatPlay } from "@/lib/api/beats-api";
import { trackEvent } from "@/lib/analytics/analytics";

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

function getSafeFileName(title: string) {
  return title
    .trim()
    .replace(/[^a-z0-9]/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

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

  const router = useRouter();

  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [downloading, setDownloading] = useState(false);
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
      trackEvent("preview_start", {
        item_id: id,
        item_name: title,
        price,
        source: "beat_card",
      });
    }
  };

  const handleDownload = async () => {
    if (!isAuthenticated || !token) {
      showToast("Please login to download this free beat");
      router.push("/login");
      return;
    }

    try {
      setDownloading(true);

      const blob = await downloadFreeMp3Beat(token, id);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${
        getSafeFileName(title) || "trevor-beats"
      }-free-tagged.mp3`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      showToast("Free beat download started");
      trackEvent("free_download", {
        item_id: id,
        item_name: title,
        file_type: "tagged_mp3",
      });
    } catch (error: unknown) {
      showToast(
        error instanceof Error ? error.message : "Could not download beat"
      );
    } finally {
      setDownloading(false);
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
          onClick={() =>
            trackEvent("select_item", {
              item_list_name: "beats_store",
              selection_source: "beat_artwork",
              items: [{ item_id: id, item_name: title, price }],
            })
          }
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

        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          aria-label={`Download free tagged MP3 for ${title}`}
          className={cn(
            "absolute right-3 top-3 z-20 inline-flex h-10 w-10 items-center justify-center rounded-2xl",
            "border border-white/15 bg-black/45 text-white shadow-lg backdrop-blur-md",
            "transition-all duration-300 hover:scale-[1.04] hover:border-primary/30 hover:bg-primary hover:text-white",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
            "opacity-100 md:opacity-0 md:group-hover/card:opacity-100",
            downloading && "opacity-100 md:opacity-100",
            "disabled:pointer-events-none disabled:opacity-70"
          )}
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowDownToLine className="h-4.5 w-4.5" />
          )}
        </button>

<div className="absolute inset-0 z-10 flex items-center justify-center">
  <button
    type="button"
    onClick={handlePreviewClick}
    aria-label={`${showPause ? "Pause" : "Play"} preview for ${title}`}
    className={cn(
      "inline-flex h-16 w-16 items-center justify-center rounded-full",
      "border border-white/20 bg-black/50 text-white shadow-2xl backdrop-blur-md",
      "transition-all duration-300 hover:scale-[1.05] hover:bg-primary hover:text-white",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40",
      "opacity-100 md:opacity-0 md:group-hover/card:opacity-100",
      isActive && "bg-primary text-white opacity-100 md:opacity-100"
    )}
  >
    {showPause ? (
      <Pause className="h-6 w-6 fill-current" />
    ) : (
      <Play className="ml-1 h-6 w-6 fill-current" />
    )}
  </button>
</div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={href}
              onClick={() =>
                trackEvent("select_item", {
                  item_list_name: "beats_store",
                  selection_source: "beat_title",
                  items: [{ item_id: id, item_name: title, price }],
                })
              }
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
          onClick={() =>
            trackEvent("select_item", {
              item_list_name: "beats_store",
              selection_source: "get_license",
              items: [{ item_id: id, item_name: title, price }],
            })
          }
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
