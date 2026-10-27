"use client";

import { Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePreviewPlayerStore } from "@/store/preview-player-store";
import type { Beat } from "@/types/beat";

type HeroListenButtonProps = {
  beat: Beat | null;
  label: string;
};

export function HeroListenButton({ beat, label }: HeroListenButtonProps) {
  const toggleTrack = usePreviewPlayerStore((state) => state.toggleTrack);

  const handleListen = () => {
    if (!beat) return;

    toggleTrack({
      id: beat.id,
      slug: beat.slug,
      title: beat.title,
      producer: "Trevor Beats",
      artworkSrc: beat.image,
      previewSrc: beat.audioUrl,
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      leftIcon={<Play className="h-4 w-4 fill-current" />}
      onClick={handleListen}
      disabled={!beat}
      className="min-w-44 border-white/20 bg-white/5 text-white hover:bg-white/10"
    >
      {label}
    </Button>
  );
}
