"use client";

import { useMemo, useRef, useState } from "react";

import { BeatHeader } from "@/components/beats/beat-header";
import {
  LicenseListCard,
  type LicenseOption,
} from "@/components/beats/license-list-card";
import { CommentsCard } from "@/components/beats/comments-card";
import { BeatInfoCard } from "@/components/beats/beat-info-card";
import { RelatedBeatsSection } from "@/components/beats/related-beats-section";
import { CommentPlaceholderModal } from "@/components/beats/comment-placeholder-modal";
import { Container } from "@/components/ui/container";

import type { Beat, BeatLicense } from "@/types/beat";
import type { Comment } from "@/types/comment";

import { recordBeatPlay, recordBeatLike } from "@/lib/api/beats-api";
import { useBeatPurchaseStore } from "@/store/beat-purchase-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import {
  type PreviewTrack,
  usePreviewPlayerStore,
} from "@/store/preview-player-store";

type BeatDetailsContentProps = {
  beat: Beat;
  relatedBeats: Beat[];
};

const comments: Comment[] = [];

function getLicensePrice(license: BeatLicense) {
  return license.price;
}

function buildLicenseFeatures(license: BeatLicense) {
  const features: string[] = [];

  if (license.maxDownloads === null) {
    features.push("Unlimited downloads");
  } else {
    features.push(
      `${license.maxDownloads} download${
        license.maxDownloads === 1 ? "" : "s"
      }`
    );
  }

  if (license.maxStreams === null) {
    features.push("Unlimited streams");
  } else {
    features.push(`${license.maxStreams.toLocaleString()} streams`);
  }

  if (license.commercialUse) {
    features.push("Commercial use");
  } else {
    features.push("Non-commercial use");
  }

  if (license.exclusiveRights) {
    features.push("Exclusive rights");
  } else {
    features.push("Non-exclusive");
  }

  return features;
}

function mapLicenseToOption(license: BeatLicense): LicenseOption {
  return {
    id: license.id,
    name: license.displayName,
    price: getLicensePrice(license),
    features: buildLicenseFeatures(license),
  };
}

export function BeatDetailsContent({
  beat,
  relatedBeats,
}: BeatDetailsContentProps) {
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const playTrackedRef = useRef(false);

  const [likeCount, setLikeCount] = useState(beat.likes);
  const [likeLoading, setLikeLoading] = useState(false);
  const [hasLiked, setHasLiked] = useState(false);
  const showToast = useCartToastStore((state) => state.showToast);

  const selectedLicense = useBeatPurchaseStore((state) => state.selectedLicense);
  const setSelectedBeat = useBeatPurchaseStore((state) => state.setSelectedBeat);
  const setSelectedLicense = useBeatPurchaseStore(
    (state) => state.setSelectedLicense
  );

  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
  const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);

  const track = useMemo<PreviewTrack>(
    () => ({
      id: beat.id,
      slug: beat.slug,
      title: beat.title,
      producer: "Trevor Beats",
      artworkSrc: beat.image,
      previewSrc: beat.audioUrl,
    }),
    [beat]
  );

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
    return [track, ...relatedQueue];
  }, [track, relatedQueue]);

  const licenses = useMemo<LicenseOption[]>(() => {
    return beat.licenses.map(mapLicenseToOption);
  }, [beat.licenses]);

  const isActive = activeTrack?.slug === beat.slug;
  const showPause = Boolean(isActive && isPlaying);

  const handlePlay = () => {
    const shouldRecordPlay = !showPause && !playTrackedRef.current;

    toggleTrack(track, detailsQueue);

    if (shouldRecordPlay) {
      playTrackedRef.current = true;
      void recordBeatPlay(beat.id);
    }
  };

  const handleLike = async () => {
    if (likeLoading || hasLiked) return;

    try {
      setLikeLoading(true);

      const response = await recordBeatLike(beat.id);

      if (response.data.liked) {
        setHasLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch {
      // Like should not break the page.
    } finally {
      setLikeLoading(false);
    }
  };

  const handleShareBeat = async () => {
    const beatUrl =
      typeof window === "undefined"
        ? `/beats/${beat.slug}`
        : `${window.location.origin}/beats/${beat.slug}`;

    const shareText = `Listen to "${beat.title}" by Trevor Beats\n\n${beat.genre} • ${beat.bpm} BPM • ${beat.key}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${beat.title} | Trevor Beats`,
          text: shareText,
          url: beatUrl,
        });

        return;
      }

      await navigator.clipboard.writeText(`${shareText}\n\n${beatUrl}`);
      showToast("Beat link copied");
    } catch {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${beatUrl}`);
        showToast("Beat shared");
      } catch {
        // silently fail
      }
    }
  };

  const handleSelectLicense = (license: LicenseOption) => {
    setSelectedBeat({
      id: beat.id,
      slug: beat.slug,
      title: beat.title,
      producer: "Trevor Beats",
      artworkSrc: beat.image,
      previewSrc: beat.audioUrl,
    });

    setSelectedLicense({
      id: license.id,
      name: license.name,
      price: license.price,
    });
  };

  return (
    <>
      <Container size="wide" className="py-10 pb-32">
        <div className="space-y-4 md:space-y-5">
          <BeatHeader
            title={beat.title}
            producer="Trevor Beats"
            artworkSrc={beat.image}
            playCount={beat.plays}
            likeCount={likeCount}
            onLike={handleLike}
            isPlaying={showPause}
            onPlay={handlePlay}
            // onAddToPlaylist={() => {}}
            onShare={handleShareBeat}
          />

          <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr] lg:items-start">
            <div className="space-y-4">
              <div id="pricing">
                <LicenseListCard
                  licenses={licenses}
                  selectedLicenseId={selectedLicense?.id ?? null}
                  onSelectLicense={handleSelectLicense}
                />
              </div>

              <RelatedBeatsSection
                beats={relatedBeats.map((relatedBeat) => ({
                  id: relatedBeat.id,
                  slug: relatedBeat.slug,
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
                duration={beat.duration}
                musicalKey={beat.key}
                tempo={`${beat.bpm}BPM`}
              />
            </div>
          </div>
        </div>
      </Container>

      <CommentPlaceholderModal
        open={commentModalOpen}
        onClose={() => setCommentModalOpen(false)}
      />
    </>
  );
}