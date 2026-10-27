"use client";

import dynamic from "next/dynamic";
import { usePreviewPlayerStore } from "@/store/preview-player-store";

const StickyPlayerShell = dynamic(() =>
  import("@/components/beats/sticky-player-shell").then(
    (module) => module.StickyPlayerShell
  )
);

export function DeferredStickyPlayer() {
  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);

  if (!activeTrack) return null;

  return <StickyPlayerShell />;
}
