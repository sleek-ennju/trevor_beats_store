"use client";

import { useEffect, useMemo, useState } from "react";
import { BeatHeader } from "@/components/beats/beat-header";
import {
  LicenseListCard,
  type LicenseOption,
} from "@/components/beats/license-list-card";
import { CommentsCard } from "@/components/beats/comments-card";
import { BeatInfoCard } from "@/components/beats/beat-info-card";
import { RelatedBeatsSection } from "@/components/beats/related-beats-section";
import { Container } from "@/components/ui/container";
import type { Comment } from "@/types/comment";
import { useBeatPurchaseStore } from "@/store/beat-purchase-store";
import {
  type PreviewTrack,
  usePreviewPlayerStore,
} from "@/store/preview-player-store";
import { getBeatBySlug, getRelatedBeats } from "@/data/beats";
import { CommentPlaceholderModal } from "./comment-placeholder-modal";
import { useCartToastStore } from "@/store/cart-toast-store";

type BeatDetailsContentProps = {
  slug: string;
};

const licenses: LicenseOption[] = [
  {
    id: "basic",
    name: "Basic License",
    price: 29,
    features: ["MP3 file", "Limited streaming", "Non-exclusive"],
  },
  {
    id: "standard",
    name: "Standard License",
    price: 79,
    features: ["MP3 + WAV", "Higher streaming limit", "Commercial use"],
  },
  {
    id: "unlimited",
    name: "Unlimited License",
    price: 149,
    features: ["Full access", "Trackouts included", "Unlimited use"],
  },
];

const comments: Comment[] = [];

export function BeatDetailsContent({ slug }: BeatDetailsContentProps) {
  const beat = getBeatBySlug(slug) ?? getBeatBySlug("dark-trap-type-beat");

  const selectedLicense = useBeatPurchaseStore(
    (state) => state.selectedLicense,
  );
  const setSelectedBeat = useBeatPurchaseStore(
    (state) => state.setSelectedBeat,
  );
  const setSelectedLicense = useBeatPurchaseStore(
    (state) => state.setSelectedLicense,
  );
  const clearSelection = useBeatPurchaseStore((state) => state.clearSelection);

  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
  const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);
  const showToast = useCartToastStore((state) => state.showToast);

  const [commentModalOpen, setCommentModalOpen] = useState(false);

  const relatedBeats = useMemo(() => {
    if (!beat) return [];

    return getRelatedBeats({
      currentSlug: beat.slug,
      genre: beat.genre,
      mood: beat.mood,
      bpm: beat.bpm,
      limit: 4,
    });
  }, [beat]);

  const track = useMemo<PreviewTrack | null>(() => {
    if (!beat) return null;

    return {
      id: beat.id,
      slug: beat.slug,
      title: beat.title,
      producer: "Trevor Beats",
      artworkSrc: beat.image,
      previewSrc: beat.audioUrl,
    };
  }, [beat]);

  const relatedQueue = useMemo<PreviewTrack[]>(() => {
    return relatedBeats.map((relatedBeat) => ({
      id: relatedBeat.id,
      slug: relatedBeat.slug,
      title: relatedBeat.title,
      producer: "Trevor Beats",
      artworkSrc: relatedBeat.image,
      previewSrc: relatedBeat.audioUrl,
    }));
  }, [relatedBeats]);

  const detailsQueue = useMemo<PreviewTrack[]>(() => {
    if (!track) return [];

    return [track, ...relatedQueue];
  }, [track, relatedQueue]);

  const isActive = activeTrack?.slug === track?.slug;
  const showPause = Boolean(isActive && isPlaying);

  useEffect(() => {
    if (!track) return;

    setSelectedBeat({
      id: track.id,
      slug: track.slug,
      title: track.title,
      producer: track.producer,
      artworkSrc: track.artworkSrc,
      previewSrc: track.previewSrc,
    });

    return () => {
      clearSelection();
    };
  }, [track, setSelectedBeat, clearSelection]);

  if (!beat || !track) {
    return (
      <Container size="wide" className="py-16">
        <div className="rounded-3xl border border-border bg-card/80 px-6 py-16 text-center">
          <h1 className="font-heading text-2xl font-semibold text-foreground">
            Beat not found
          </h1>

          <p className="mt-3 text-muted-foreground">
            This beat could not be found or may no longer be available.
          </p>
        </div>
      </Container>
    );
  }

  return (
    <Container size="wide" className="py-10 pb-32">
      <div className="space-y-4 md:space-y-5">
        <BeatHeader
          title={beat.title}
          producer="Trevor Beats"
          artworkSrc={beat.image}
          playCount={100}
          likeCount={10}
          isPlaying={showPause}
          onPlay={() => toggleTrack(track, detailsQueue)}
          onAddToPlaylist={() => {}}
          onShare={() => {}}
          onLike={() =>
            showToast("Favorites will be available when accounts are enabled")
          }
        />

        <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr] lg:items-start">
          <div className="space-y-4">
            <div id="pricing" className="scroll-mt-28">
              <LicenseListCard
                licenses={licenses}
                selectedLicenseId={selectedLicense?.id ?? null}
                onSelectLicense={(license) =>
                  setSelectedLicense({
                    id: license.id,
                    name: license.name,
                    price: license.price,
                  })
                }
              />
            </div>

            <RelatedBeatsSection
              beats={relatedBeats.map((relatedBeat) => ({
                id: relatedBeat.id,
                title: relatedBeat.title,
                price: relatedBeat.price,
                bpm: relatedBeat.bpm,
                keyLabel: relatedBeat.key,
                imageSrc: relatedBeat.image,
                previewSrc: relatedBeat.audioUrl,
                href: `/beats/${relatedBeat.slug}`,
              }))}
            />
          </div>

          <div className="space-y-4">
            <CommentsCard
              comments={comments}
              onAddComment={() => setCommentModalOpen(true)}
            />

            <BeatInfoCard
              genre={beat.genre}
              duration="03:10"
              musicalKey={beat.key}
              tempo={`${beat.bpm}BPM`}
            />
          </div>
        </div>
      </div>

      <CommentPlaceholderModal
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
      />
    </Container>
  );
}
