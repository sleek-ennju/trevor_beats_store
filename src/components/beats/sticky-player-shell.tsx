"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  MoreVertical,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
} from "lucide-react";
import { cn } from "@/lib/utils/utils";
import { useBeatPurchaseStore } from "@/store/beat-purchase-store";
import { usePreviewPlayerStore } from "@/store/preview-player-store";
import { useRouter, usePathname } from "next/navigation";
import { useCartStore } from "@/store/cart-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { MobilePlayerOptionsSheet } from "@/components/beats/mobile-player-options-sheet";


type StickyPlayerShellProps = {
  className?: string;
};

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "00:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function StickyPlayerShell({ className }: StickyPlayerShellProps) {
    const selectedBeat = useBeatPurchaseStore((state) => state.selectedBeat);
    const selectedLicense = useBeatPurchaseStore((state) => state.selectedLicense);

    const router = useRouter();
    const pathname = usePathname();

    const cartItems = useCartStore((s) => s.items);
    const addToCart = useCartStore((s) => s.addToCart);

    const isCartPage = pathname === "/cart";
    const [optionsOpen, setOptionsOpen] = useState(false);
    const showToast = useCartToastStore((state) => state.showToast);



    const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
    const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
    const currentTime = usePreviewPlayerStore((state) => state.currentTime);
    const duration = usePreviewPlayerStore((state) => state.duration);
    const volume = usePreviewPlayerStore((state) => state.volume);

    const pause = usePreviewPlayerStore((state) => state.pause);
    const resume = usePreviewPlayerStore((state) => state.resume);
    const playTrack = usePreviewPlayerStore((state) => state.playTrack);
    const setVolume = usePreviewPlayerStore((state) => state.setVolume);
    const setCurrentTime = usePreviewPlayerStore((state) => state.setCurrentTime);

    const playNext = usePreviewPlayerStore((state) => state.playNext);
    const playPrevious = usePreviewPlayerStore((state) => state.playPrevious);
    const hasNextTrack = usePreviewPlayerStore((state) => state.hasNextTrack);
    const hasPreviousTrack = usePreviewPlayerStore((state) => state.hasPreviousTrack);

    const canPlayNext = hasNextTrack();
    const canPlayPrevious = hasPreviousTrack();
    const displayTrack = activeTrack ?? selectedBeat;

    if (!displayTrack || (!activeTrack && !selectedLicense)) {
      return null;
    }

    const progressPercent = duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

    const togglePlayback = () => {
      if (activeTrack) {
        if (isPlaying) {
          pause();
          return;
        }

        resume();
        return;
      }

      if (selectedBeat) {
        playTrack({
          id: selectedBeat.id,
          slug: selectedBeat.slug,
          title: selectedBeat.title,
          producer: selectedBeat.producer,
          artworkSrc: selectedBeat.artworkSrc,
          previewSrc: selectedBeat.previewSrc,
        });
      }
    };
    
    const cartItemExists =
      displayTrack &&
      selectedLicense &&
      cartItems.some(
        (item) =>
          item.slug === displayTrack.slug &&
          item.licenseId === selectedLicense.id
    );

    const cartHasItems = cartItems.length > 0;

    const ctaLabel = (() => {
      if (isCartPage && cartHasItems) return "Proceed to Checkout";

      if (cartItemExists) return "View Cart";

      if (selectedLicense) {
        return `Add ${selectedLicense.name} – $${selectedLicense.price}`;
      }

      return "Select License";
    })();

    const handleCtaClick = () => {
      if (!displayTrack) return;

      if (isCartPage && cartHasItems) {
        router.push("/cart?checkout=true");
        return;
      }

      if (cartItemExists) {
        router.push("/cart");
        return;
      }

      if (!selectedLicense) {
        router.push(`/beats/${displayTrack.slug}`);
        return;
      }

      addToCart({
        id: displayTrack.id,
        slug: displayTrack.slug,
        title: displayTrack.title,
        producer: displayTrack.producer,
        artworkSrc: displayTrack.artworkSrc,
        previewSrc: displayTrack.previewSrc,
        licenseId: selectedLicense.id,
        licenseName: selectedLicense.name,
        price: selectedLicense.price,
      });
      
      showToast(`${displayTrack.title} added to cart`);

      router.push("/cart");
    };

    const getBeatUrl = () => {
      if (!displayTrack) return "";

      if (typeof window === "undefined") {
        return `/beats/${displayTrack.slug}`;
      }

      return `${window.location.origin}/beats/${displayTrack.slug}`;
    };

    const handleCopyLink = async () => {
      const url = getBeatUrl();

      try {
        await navigator.clipboard.writeText(url);
        showToast("Beat link copied");
      } catch {
        showToast("Could not copy link");
      }

      setOptionsOpen(false);
    };

    const handleShareBeat = async () => {
      if (!displayTrack) return;

      const url = getBeatUrl();

      try {
        if (navigator.share) {
          await navigator.share({
            title: displayTrack.title,
            text: `Listen to ${displayTrack.title} by ${displayTrack.producer}`,
            url,
          });
        } else {
          await navigator.clipboard.writeText(url);
          showToast("Beat link copied");
        }
      } catch {
        // user may cancel native share; no need to show error
      }

      setOptionsOpen(false);
    };

    const handleSelectLicense = () => {
      if (!displayTrack) return;

      setOptionsOpen(false);
      router.push(`/beats/${displayTrack.slug}#pricing`);
    };
    

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85",
        className
      )}
    >
      {/* Mobile */}
      <div className="md:hidden">
        <div className="px-3 pt-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          <div className="relative mt-2">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={duration ? currentTime : 0}
              onChange={(event) => setCurrentTime(Number(event.target.value))}
              className="relative z-10 h-2 w-full cursor-pointer appearance-none rounded-full bg-transparent accent-primary"
              aria-label="Seek playback"
            />

            <div className="absolute left-0 top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-muted" />

            <div
              className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary"
              style={{
                width: `${progressPercent}%`,
                boxShadow: "0 0 8px rgba(34,197,94,0.6)",
                }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 px-3 pb-3 pt-2">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-(--radius-2)">
            <Image
              src={displayTrack.artworkSrc}
              alt={`${displayTrack.title} artwork`}
              fill
              className={cn(
                "object-cover transition-transform duration-300",
                isPlaying && "scale-105"
              )}
              sizes="48px"
            />
          </div>

          <div className="min-w-0 flex-1">
            <Link
              href={`/beats/${displayTrack.slug}`}
              className="block truncate text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
            >
              {displayTrack.title}
            </Link>

            <p className="truncate text-xs text-muted-foreground">
              {displayTrack.producer}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
                type="button"
                onClick={playPrevious}
                disabled={!canPlayPrevious && currentTime <= 3}
                aria-label="Previous track"
                className={cn(
                    "inline-flex h-9 w-9 items-center justify-center transition-colors",
                    canPlayPrevious || currentTime > 3
                    ? "text-foreground/75 hover:text-primary"
                    : "cursor-not-allowed text-muted-foreground/40"
                )}
                >
                <SkipBack className="h-4 w-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause playback" : "Resume playback"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-primary/10 active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current" />
              )}
            </button>

            <button
                type="button"
                onClick={playNext}
                disabled={!canPlayNext}
                aria-label="Next track"
                className={cn(
                    "inline-flex h-9 w-9 items-center justify-center transition-colors",
                    canPlayNext
                    ? "text-foreground/75 hover:text-primary"
                    : "cursor-not-allowed text-muted-foreground/40"
                )}
                >
                    <SkipForward className="h-4 w-4 fill-current" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 px-3 pb-3">
          <button
            type="button"
            onClick={handleCtaClick}
            className={cn(
              "inline-flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-all duration-200",
              isCartPage
                ? "bg-primary text-white hover:bg-primary-hover"
                : selectedLicense
                ? "bg-primary text-white hover:bg-primary-hover active:scale-95"
                : "bg-primary/40 text-white/70"
            )}
          >
            {ctaLabel}
          </button>

          <button
            type="button"
            onClick={() => setOptionsOpen(true)}
            aria-label="More options"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground/75 transition-colors hover:bg-muted hover:text-primary"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden max-w-350 items-center gap-4 px-3 py-3 md:flex md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-(--radius-2)">
            <Image
              src={displayTrack.artworkSrc}
              alt={`${displayTrack.title} artwork`}
              fill
              className="object-cover"
              sizes="48px"
            />
          </div>

          <div className="min-w-0">
            <Link
              href={`/beats/${displayTrack.slug}`}
              className="block truncate text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
            >
              {displayTrack.title}
            </Link>

            <p className="truncate text-xs text-muted-foreground">
              {displayTrack.producer}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
                type="button"
                onClick={playPrevious}
                disabled={!canPlayPrevious && currentTime <= 3}
                aria-label="Previous track"
                className={cn(
                    "transition-colors",
                    canPlayPrevious || currentTime > 3
                    ? "text-foreground/70 hover:text-primary"
                    : "cursor-not-allowed text-muted-foreground/40"
                )}
                >
                <SkipBack className="h-4 w-4 fill-current" />
            </button>

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPlaying ? "Pause playback" : "Resume playback"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-primary/10"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="h-5 w-5 fill-current" />
            )}
          </button>

          <button
                type="button"
                onClick={playNext}
                disabled={!canPlayNext}
                aria-label="Next track"
                className={cn(
                    "transition-colors",
                    canPlayNext
                    ? "text-foreground/70 hover:text-primary"
                    : "cursor-not-allowed text-muted-foreground/40"
                )}
                >
                    <SkipForward className="h-4 w-4 fill-current" />
            </button>
        </div>

        <div className="hidden min-w-0 flex-1 items-center gap-3 lg:flex">
          <span className="w-12 text-right text-sm text-muted-foreground">
            {formatTime(currentTime)}
          </span>

          <div className="relative flex-1">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={duration ? currentTime : 0}
              onChange={(event) => setCurrentTime(Number(event.target.value))}
              className="relative z-10 h-2 w-full cursor-pointer appearance-none rounded-full bg-transparent accent-primary"
              aria-label="Seek playback"
            />

            <div className="absolute left-0 top-1/2 h-2 w-full -translate-y-1/2 rounded-full bg-muted" />

            <div
              className="absolute left-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-primary/40"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <span className="w-12 text-sm text-muted-foreground">
            {formatTime(duration)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleCtaClick}
          className={cn(
            "inline-flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-all duration-200",
            isCartPage
              ? "bg-primary text-white hover:bg-primary-hover"
              : selectedLicense
              ? "bg-primary text-white hover:bg-primary-hover active:scale-95"
              : "bg-primary/40 text-white/70"
          )}
        >
          {ctaLabel}
        </button>

        <div className="hidden items-center gap-3 md:flex">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-foreground/70" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              className="w-20 cursor-pointer accent-primary"
              aria-label="Volume"
            />
          </div>

          <button
            type="button"
            aria-label="More options"
            className="text-foreground/70 transition-colors hover:text-primary"
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobilePlayerOptionsSheet
        open={optionsOpen}
        track={displayTrack}
        hasSelectedLicense={Boolean(selectedLicense)}
        onClose={() => setOptionsOpen(false)}
        onCopyLink={handleCopyLink}
        onShare={handleShareBeat}
        onSelectLicense={handleSelectLicense}
      />
    </div>
  );
}