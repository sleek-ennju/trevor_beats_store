"use client";

import { useEffect, useMemo } from "react";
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

const relatedBeats = [
  {
    id: "related-1",
    title: "Dark Trap Type Beat",
    price: 49,
    bpm: 140,
    keyLabel: "F Minor",
    imageSrc: "/essentials/featured-beat-1.png",
    previewSrc: "/essentials/previews/featured-beat-1.mp3",
    href: "/beats/dark-trap-type-beat-1",
  },
  {
    id: "related-2",
    title: "Dark Trap Type Beat",
    price: 49,
    bpm: 140,
    keyLabel: "F Minor",
    imageSrc: "/essentials/featured-beat-2.png",
    previewSrc: "/essentials/previews/featured-beat-2.mp3",
    href: "/beats/dark-trap-type-beat-2",
  },
  {
    id: "related-3",
    title: "Dark Trap Type Beat",
    price: 49,
    bpm: 140,
    keyLabel: "F Minor",
    imageSrc: "/essentials/featured-beat-3.png",
    previewSrc: "/essentials/previews/featured-beat-1.mp3",
    href: "/beats/dark-trap-type-beat-3",
  },
  {
    id: "related-4",
    title: "Dark Trap Type Beat",
    price: 49,
    bpm: 140,
    keyLabel: "F Minor",
    imageSrc: "/essentials/featured-beat-4.png",
    previewSrc: "/essentials/previews/featured-beat-2.mp3",
    href: "/beats/dark-trap-type-beat-4",
  },
];

export function BeatDetailsContent({
  slug,
}: BeatDetailsContentProps) {
  const selectedLicense = useBeatPurchaseStore((state) => state.selectedLicense);
  const setSelectedBeat = useBeatPurchaseStore((state) => state.setSelectedBeat);
  const setSelectedLicense = useBeatPurchaseStore((state) => state.setSelectedLicense);
  const clearSelection = useBeatPurchaseStore((state) => state.clearSelection);

  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
  const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);

  const track = useMemo<PreviewTrack>(
    () => ({
      id: slug,
      slug,
      title: "Dark Trap Beats",
      producer: "Trevor Beats",
      artworkSrc: "/essentials/featured-beat-4.png",
      previewSrc: "/essentials/previews/featured-beat-1.mp3",
    }),
    [slug]
  );

  const relatedQueue = useMemo<PreviewTrack[]>(
    () =>
        relatedBeats.map((beat) => ({
        id: beat.id,
        slug: beat.href.replace("/beats/", ""),
        title: beat.title,
        producer: "Trevor Beats",
        artworkSrc: beat.imageSrc,
        previewSrc: beat.previewSrc,
        })),
    []
    );

    const detailsQueue = useMemo<PreviewTrack[]>(
        () => [track, ...relatedQueue],
        [track, relatedQueue]
    );

  const isActive = activeTrack?.slug === track.slug;
  const showPause = isActive && isPlaying;

  useEffect(() => {
    setSelectedBeat({
      id: track.id,
      slug,
      title: track.title,
      producer: track.producer,
      artworkSrc: track.artworkSrc,
      previewSrc: track.previewSrc,
    });

    return () => {
      clearSelection();
    };
  }, [slug, track, setSelectedBeat, clearSelection]);

  console.log("current slug",slug);

    return (
    <>
      <Container size="wide" className="py-10 pb-32">
        <div className="space-y-4 md:space-y-5">
          <BeatHeader
            title={track.title}
            producer={track.producer}
            artworkSrc={track.artworkSrc}
            playCount={100}
            likeCount={10}
            isPlaying={showPause}
            onPlay={() => toggleTrack(track, detailsQueue)}
            onLike={() => {}}
            onAddToPlaylist={() => {}}
            onShare={() => {}}
          />

          <div className="grid gap-4 lg:grid-cols-[1.6fr_0.8fr] lg:items-start">
            <div id="pricing" className="space-y-4">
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

              <RelatedBeatsSection beats={relatedBeats} />
            </div>

            <div className="space-y-4">
              <CommentsCard
                comments={comments}
                onAddComment={() => {}}
              />

              <BeatInfoCard
                genre="Hip Hop"
                duration="03:10"
                musicalKey="F# maj / G maj"
                tempo="140BPM"
              />
            </div>
          </div>
        </div>
      </Container>
      
    </>
  );
}