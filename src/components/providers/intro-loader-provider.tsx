"use client";

import { useEffect, useState } from "react";
import { IntroLoader } from "@/components/loaders/intro-loader";

type IntroLoaderProviderProps = {
  children: React.ReactNode;
  initialShouldShow: boolean;
};

const INTRO_LOADER_COOKIE = "trevorbeats-intro-loader-seen";
const INTRO_DURATION = 1800;

type IntroPhase = "showing" | "done";

export function IntroLoaderProvider({
  children,
  initialShouldShow,
}: IntroLoaderProviderProps) {
  const [phase, setPhase] = useState<IntroPhase>(
    initialShouldShow ? "showing" : "done"
  );

  useEffect(() => {
    if (!initialShouldShow) return;

    const timer = window.setTimeout(() => {
      document.cookie = `${INTRO_LOADER_COOKIE}=true; path=/; max-age=31536000; samesite=lax`;
      setPhase("done");
    }, INTRO_DURATION);

    return () => window.clearTimeout(timer);
  }, [initialShouldShow]);

  return (
    <>
      <IntroLoader isVisible={phase === "showing"} />
      <div
        data-app-shell
        aria-hidden={phase === "showing" ? "true" : undefined}
        className={phase === "showing" ? "invisible" : "visible"}
      >
        {children}
      </div>
    </>
  );
}