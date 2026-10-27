"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import type { Beat } from "@/types/beat";

const HeroPlayerCard = dynamic(() =>
  import("./hero-player-card").then((module) => module.HeroPlayerCard)
);

type DesktopHeroPlayerProps = {
  beat: Beat | null;
};

export function DesktopHeroPlayer({ beat }: DesktopHeroPlayerProps) {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewport = () => setIsDesktop(mediaQuery.matches);

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  if (!isDesktop) return null;

  return (
    <div className="hidden items-center justify-end lg:flex">
      <div className="translate-x-2 lg:translate-x-4">
        <HeroPlayerCard beat={beat} />
      </div>
    </div>
  );
}
