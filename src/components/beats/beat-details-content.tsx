"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { BeatHeader } from "@/components/beats/beat-header";
import {
  LicenseListCard,
  type LicenseOption,
} from "@/components/beats/license-list-card";
import { CommentsCard } from "@/components/beats/comments-card";
import { BeatInfoCard } from "@/components/beats/beat-info-card";
import { RelatedBeatsSection } from "@/components/beats/related-beats-section";
import { Container } from "@/components/ui/container";

import type { Beat, BeatLicense } from "@/types/beat";
import { useTranslations } from "next-intl";


import { recordBeatPlay, recordBeatLike, downloadFreeMp3Beat } from "@/lib/api/beats-api";
import { useBeatPurchaseStore } from "@/store/beat-purchase-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import {
  type PreviewTrack,
  usePreviewPlayerStore,
} from "@/store/preview-player-store";
import { useAuthStore } from "@/store/auth-store";
import {
  BeatComment,
  createBeatComment,
  getBeatComments,
} from "@/lib/api/comments-api";
import { beatAnalyticsItem, trackEvent } from "@/lib/analytics/analytics";

type BeatDetailsContentProps = {
  beat: Beat;
  relatedBeats: Beat[];
};

function getLicensePrice(license: BeatLicense) {
  return license.price;
}

function buildLicenseFeatures(
  license: BeatLicense,
  t: ReturnType<typeof useTranslations>
) {
  const features: string[] = [];

  // Files delivered per tier, matching the comparison table on /licensing.
  const filesByTier: Record<string, string> = {
    basic: t("licenseFeatures.files.basic"),
    standard: t("licenseFeatures.files.standard"),
    unlimited: t("licenseFeatures.files.withStems"),
    exclusive: t("licenseFeatures.files.withStems"),
  };
  const files = filesByTier[license.licenseTier];
  if (files) features.push(files);

  features.push(
    license.maxDownloads === null
      ? t("licenseFeatures.unlimitedDownloads")
      : t("licenseFeatures.downloads", {
          count: license.maxDownloads,
        })
  );

  features.push(
    license.maxStreams === null
      ? t("licenseFeatures.unlimitedStreams")
      : t("licenseFeatures.streams", {
          count: license.maxStreams,
        })
  );

  features.push(
    // The public licensing guide allows commercial releases on Basic.
    license.licenseTier === "basic" || license.commercialUse
      ? t("licenseFeatures.commercialUse")
      : t("licenseFeatures.nonCommercialUse")
  );

  features.push(
    license.exclusiveRights
      ? t("licenseFeatures.exclusiveRights")
      : t("licenseFeatures.nonExclusive")
  );

  return features;
}

function mapLicenseToOption(
  license: BeatLicense,
  t: ReturnType<typeof useTranslations>
): LicenseOption {
  return {
    id: license.id,
    name: license.displayName,
    price: getLicensePrice(license),
    features: buildLicenseFeatures(license, t),
  };
}

const COMMENTS_LIMIT = 5;

export function BeatDetailsContent({
  beat,
  relatedBeats,
}: BeatDetailsContentProps) {
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );
  const t = useTranslations("BeatDetailsContent");

  const [comments, setComments] = useState<BeatComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(true);

  const [comment, setComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  

  const [downloadingBeat, setDownloadingBeat] = useState(false);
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
  return beat.licenses.map((license) => mapLicenseToOption(license, t));
}, [beat.licenses, t]);

  const isActive = activeTrack?.slug === beat.slug;
  const showPause = Boolean(isActive && isPlaying);

  useEffect(() => {
    trackEvent("view_item", {
      currency: "USD",
      value: beat.price,
      items: [beatAnalyticsItem(beat)],
    });
  }, [beat]);

  const fetchComments = useCallback(
    async (targetPage = 1, append = false) => {
      try {
        setLoadingComments(true);

        const response = await getBeatComments(
          beat.id,
          targetPage,
          COMMENTS_LIMIT,
          token ?? undefined
        );

        const incomingComments = response.data.data;
        const pagination = response.data.pagination;

        setComments((prev) =>
          append ? [...prev, ...incomingComments] : incomingComments
        );

        setPage(targetPage);
        setHasMore(targetPage < pagination.total_pages);
      } catch {
        showToast(t("comments.loadError"));
      } finally {
        setLoadingComments(false);
      }
    },
    [beat.id, token, showToast, t]
  );

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      fetchComments();
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [fetchComments]);

  const handlePlay = () => {
    const shouldRecordPlay = !showPause && !playTrackedRef.current;
    toggleTrack(track, detailsQueue);

    if (shouldRecordPlay) {
      playTrackedRef.current = true;
      void recordBeatPlay(beat.id);
      trackEvent("preview_start", {
        ...beatAnalyticsItem(beat),
        source: "beat_details",
      });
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
        trackEvent("like_beat", beatAnalyticsItem(beat));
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

    const shareText = t("share.text", {
      title: beat.title,
      genre: beat.genre,
      bpm: beat.bpm,
      key: beat.key,
    });

    try {
      if (navigator.share) {
        await navigator.share({
          title: t("share.title", { title: beat.title }),
          text: shareText,
          url: beatUrl,
        });

        trackEvent("share", {
          method: "native_share",
          content_type: "beat",
          ...beatAnalyticsItem(beat),
        });

        return;
      }

      await navigator.clipboard.writeText(`${shareText}\n\n${beatUrl}`);
      trackEvent("share", {
        method: "clipboard",
        content_type: "beat",
        ...beatAnalyticsItem(beat),
      });
      showToast(t("share.linkCopied"));
    } catch {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${beatUrl}`);
        showToast(t("share.shared"));
      } catch {
        // silently fail
      }
    }
  };

  const handleDownloadBeat = async () => {
    if (!isAuthenticated || !token) {
      showToast(t("download.loginRequired"));
      return;
    }

    try {
      setDownloadingBeat(true);

      const blob = await downloadFreeMp3Beat(
        token,
        beat.id
      );

      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      const safeBeatTitle = beat.title
        .replace(/[^a-z0-9]/gi, "-")
        .toLowerCase();

      link.href = url;
      link.download = `${safeBeatTitle || "trevor-beats"}-free.mp3`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      showToast(t("download.started"));
      trackEvent("free_download", {
        ...beatAnalyticsItem(beat),
        file_type: "tagged_mp3",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : t("download.failed");

      showToast(message);
    } finally {
      setDownloadingBeat(false);
    }
  };

  const handleSubmitComment = async () => {
    const cleanComment = comment.trim();

    if (!isAuthenticated || !token) {
      showToast(t("comments.signInRequired"));
      return;
    }

    if (!cleanComment) {
      showToast(t("comments.emptyComment"));
      return;
    }

    try {
      setSubmittingComment(true);

      const response = await createBeatComment(
        beat.id,
        cleanComment,
        token
      );

      setComments((prev) => [response.data.data, ...prev]);

      setComment("");

      showToast(response.data.message || t("comments.posted"));
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : t("comments.postFailed");

      showToast(message);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleLoadMoreComments = () => {
    fetchComments(page + 1, true);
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

    trackEvent("select_license", {
      ...beatAnalyticsItem(beat),
      license_id: license.id,
      license_name: license.name,
      value: license.price,
      currency: "USD",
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
            onDownload={handleDownloadBeat}
            onShare={handleShareBeat}
            downloading={downloadingBeat}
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
                loading={loadingComments}
                comment={comment}
                submitting={submittingComment}
                isAuthenticated={isAuthenticated}
                hasMore={hasMore}
                onCommentChange={setComment}
                onSubmitComment={handleSubmitComment}
                onLoadMore={handleLoadMoreComments}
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
    </>
  );
}
