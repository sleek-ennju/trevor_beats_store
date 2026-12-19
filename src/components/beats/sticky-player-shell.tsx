"use client";

import { useState } from "react";
import Image from "@/components/ui/smart-image";
import { Link } from "@/i18n/navigation";
import { usePathname, useRouter } from "next/navigation";
import {
  MoreVertical,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";
import { useBeatPurchaseStore } from "@/store/beat-purchase-store";
import { usePreviewPlayerStore } from "@/store/preview-player-store";
import { useCartStore } from "@/store/cart-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useSoulTransferStore } from "@/store/soul-transfer-store";
import { MobilePlayerOptionsSheet } from "@/components/beats/mobile-player-options-sheet";
import { trackEvent } from "@/lib/analytics/analytics";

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
  const router = useRouter();
  const pathname = usePathname();

  const [optionsOpen, setOptionsOpen] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const selectedBeat = useBeatPurchaseStore((state) => state.selectedBeat);
  const selectedLicense = useBeatPurchaseStore(
    (state) => state.selectedLicense,
  );
  const clearSelection = useBeatPurchaseStore((state) => state.clearSelection);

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
  const resetPlayer = usePreviewPlayerStore((state) => state.reset);
  const hasNextTrack = usePreviewPlayerStore((state) => state.hasNextTrack);
  const hasPreviousTrack = usePreviewPlayerStore(
    (state) => state.hasPreviousTrack,
  );

  const cartItems = useCartStore((state) => state.items);
  const addToCart = useCartStore((state) => state.addToCart);
  const showToast = useCartToastStore((state) => state.showToast);

  const soulTriggerKey = useSoulTransferStore((state) => state.triggerKey);

  const displayTrack =
    selectedLicense && selectedBeat
      ? selectedBeat
      : (activeTrack ?? selectedBeat);

  if (!displayTrack || (!activeTrack && !selectedLicense)) {
    return null;
  }

  const isCartPage = pathname === "/cart";
  const cartHasItems = cartItems.length > 0;

  const cartItemExists =
    displayTrack &&
    selectedLicense &&
    cartItems.some(
      (item) =>
        item.slug === displayTrack.slug &&
        item.licenseId === selectedLicense.id,
    );

  const buyLabel = (() => {
    if (isCartPage && cartHasItems) return "Proceed to Checkout";

    if (cartItemExists) return "View Cart";

    if (selectedLicense) {
      return `Add ${selectedLicense.name} – $${selectedLicense.price}`;
    }

    return "Select License";
  })();

  const progressPercent =
    duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  const canPlayNext = hasNextTrack();
  const canPlayPrevious = hasPreviousTrack();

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

  const handleCtaClick = () => {
    if (!displayTrack) return;

    if (isCartPage && cartHasItems) {
      if (!isAuthenticated) {
        showToast("Please sign in to continue checkout");
        router.push("/login?redirect=/cart?checkout=true");
        return;
      }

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

    trackEvent("add_to_cart", {
      currency: "USD",
      value: selectedLicense.price,
      items: [
        {
          item_id: displayTrack.id,
          item_name: displayTrack.title,
          item_variant: selectedLicense.name,
          license_id: selectedLicense.id,
          price: selectedLicense.price,
          quantity: 1,
        },
      ],
    });

    clearSelection();

    showToast(`${displayTrack.title} added to cart`);
    router.push("/cart");
  };

  const getBeatUrl = () => {
    if (typeof window === "undefined") {
      return `/beats/${displayTrack.slug}`;
    }

    return `${window.location.origin}/beats/${displayTrack.slug}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getBeatUrl());
      showToast("Beat link copied");
    } catch {
      showToast("Could not copy link");
    }

    setOptionsOpen(false);
  };

  const handleShareBeat = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `Purchase ${displayTrack.title} | Trevor Beats`,
          text: `Purchase a license for "${displayTrack.title}" by ${displayTrack.producer}`,
          url: getBeatUrl(),
        });
      } else {
        await navigator.clipboard.writeText(getBeatUrl());
        showToast("Beat link copied");
      }
    } catch {
      // User may cancel native share.
    }

    setOptionsOpen(false);
  };

  const handleSelectLicense = () => {
    setOptionsOpen(false);
    router.push(`/beats/${displayTrack.slug}#pricing`);
  };

  const handleFavoritePlaceholder = () => {
    showToast("Favorites will be available when accounts are enabled");
  };

  const handleDismissPlayer = () => {
    setOptionsOpen(false);
    pause();

    if (shouldReduceMotion) {
      resetPlayer();
      clearSelection();
      return;
    }

    setIsDismissing(true);
  };

  const finishDismissPlayer = () => {
    if (!isDismissing) return;

    resetPlayer();
    clearSelection();
    setIsDismissing(false);
  };

  return (
    <>
      <motion.div
        key={`sticky-player-${soulTriggerKey}`}
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 overflow-hidden border-t border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85",
          className,
        )}
        initial={false}
        animate={
          isDismissing
            ? { y: "110%", opacity: 0 }
            : soulTriggerKey > 0
            ? {
                y: 0,
                opacity: 1,
                boxShadow: [
                  "0 0 0 rgba(34,197,94,0)",
                  "0 -6px 18px rgba(34,197,94,0.10)",
                  "0 -3px 10px rgba(34,197,94,0.06)",
                  "0 0 0 rgba(34,197,94,0)",
                ],
                scale: [1, 1.0025, 1],
              }
            : { y: 0, opacity: 1 }
        }
        transition={{
          duration: isDismissing ? 0.24 : 0.52,
          ease: [0.25, 1, 0.5, 1],
        }}
        onAnimationComplete={finishDismissPlayer}
      >
        {soulTriggerKey > 0 && (
          <motion.div
            key={`soul-pressure-${soulTriggerKey}`}
            className="pointer-events-none absolute inset-0 z-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.45, 0] }}
            transition={{ duration: 0.52, ease: "easeOut" }}
          >
            <motion.div
              className="absolute inset-x-0 top-0 h-px bg-primary/35"
              initial={{ opacity: 0, scaleX: 0.92 }}
              animate={{ opacity: [0, 0.8, 0], scaleX: [0.92, 1, 0.98] }}
              transition={{ duration: 0.52, ease: [0.25, 1, 0.5, 1] }}
            />

            <motion.div
              className="absolute inset-x-0 bottom-0 h-8 bg-[radial-gradient(ellipse_at_center,rgba(34,197,94,0.08),transparent_70%)]"
              initial={{ opacity: 0, scaleY: 0.85 }}
              animate={{ opacity: [0, 1, 0], scaleY: [0.85, 1.08, 1] }}
              transition={{ duration: 0.52, ease: [0.25, 1, 0.5, 1] }}
            />
          </motion.div>
        )}

        {/* Mobile */}
        <div className="relative z-10 md:hidden">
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
                className="absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_8px_rgba(34,197,94,0.6)]"
                style={{ width: `${progressPercent}%` }}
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
                  isPlaying && "scale-105",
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
                    : "cursor-not-allowed text-muted-foreground/40",
                )}
              >
                <SkipBack className="h-4 w-4 fill-current" />
              </button>

              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? "Pause playback" : "Resume playback"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary text-primary transition-all hover:bg-primary/10 active:scale-95"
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
                    : "cursor-not-allowed text-muted-foreground/40",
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
                selectedLicense || isCartPage
                  ? "bg-primary text-white hover:bg-primary-hover active:scale-95"
                  : "bg-primary/40 text-white/70",
              )}
            >
              {buyLabel}
            </button>

            <button
              type="button"
              onClick={() => setOptionsOpen(true)}
              aria-label="More options"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground/75 transition-colors hover:bg-muted hover:text-primary"
            >
              <MoreVertical className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleDismissPlayer}
              aria-label="Close player"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground/75 transition-colors hover:bg-muted hover:text-primary"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Desktop */}
        <div className="relative z-10 mx-auto hidden max-w-350 items-center gap-4 px-3 py-3 md:flex md:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-(--radius-2)">
              <Image
                src={displayTrack.artworkSrc}
                alt={`${displayTrack.title} artwork`}
                fill
                className={cn(
                  "object-cover transition-transform duration-300",
                  isPlaying && "scale-105",
                )}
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
                  : "cursor-not-allowed text-muted-foreground/40",
              )}
            >
              <SkipBack className="h-4 w-4 fill-current" />
            </button>

            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? "Pause playback" : "Resume playback"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary text-primary transition-all hover:bg-primary/10 active:scale-95"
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
                  : "cursor-not-allowed text-muted-foreground/40",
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
              "ml-auto inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-200",
              selectedLicense || isCartPage
                ? "bg-primary text-white hover:bg-primary-hover active:scale-95"
                : "bg-primary/40 text-white/70",
            )}
          >
            {buyLabel}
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
              onClick={() => setOptionsOpen(true)}
              aria-label="More options"
              className="text-foreground/70 transition-colors hover:text-primary"
            >
              <MoreVertical className="h-5 w-5" />
            </button>


            <button
              type="button"
              onClick={handleDismissPlayer}
              aria-label="Close player"
              title="Close player"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground/70 transition-colors hover:bg-muted hover:text-primary"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.div>
      <MobilePlayerOptionsSheet
        open={optionsOpen}
        track={displayTrack}
        hasSelectedLicense={Boolean(selectedLicense)}
        onClose={() => setOptionsOpen(false)}
        onCopyLink={handleCopyLink}
        onShare={handleShareBeat}
        onSelectLicense={handleSelectLicense}
        onFavoritePlaceholder={handleFavoritePlaceholder}
      />
    </>
  );
}
