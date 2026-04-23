"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { usePreviewPlayerStore } from "@/store/preview-player-store";

type AudioPreviewProviderProps = {
  children: React.ReactNode;
};

export function AudioPreviewProvider({
  children,
}: AudioPreviewProviderProps) {
  const pathname = usePathname();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const previousTrackIdRef = useRef<string | null>(null);

  const activeTrack = usePreviewPlayerStore((state) => state.activeTrack);
  const isPlaying = usePreviewPlayerStore((state) => state.isPlaying);
  const volume = usePreviewPlayerStore((state) => state.volume);
  const currentTime = usePreviewPlayerStore((state) => state.currentTime);

  const setPlaying = usePreviewPlayerStore((state) => state.setPlaying);
  const setReady = usePreviewPlayerStore((state) => state.setReady);
  const setDuration = usePreviewPlayerStore((state) => state.setDuration);
  const setCurrentTime = usePreviewPlayerStore((state) => state.setCurrentTime);
  const reset = usePreviewPlayerStore((state) => state.reset);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoadedMetadata = () => {
      setReady(true);
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
      audio.currentTime = 0;
    };

    const onPause = () => {
      setPlaying(false);
    };

    const onPlay = () => {
      setPlaying(true);
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
    };
  }, [setCurrentTime, setDuration, setPlaying, setReady]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (Math.abs(audio.currentTime - currentTime) > 0.25) {
      audio.currentTime = currentTime;
    }
  }, [currentTime]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextTrackId = activeTrack?.id ?? null;
    const previousTrackId = previousTrackIdRef.current;
    const trackChanged = nextTrackId !== previousTrackId;

    if (!activeTrack) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      previousTrackIdRef.current = null;
      return;
    }

    if (trackChanged) {
      audio.src = activeTrack.previewSrc;
      audio.load();
      previousTrackIdRef.current = activeTrack.id;
    }

    if (isPlaying) {
      void audio.play().catch(() => {
        setPlaying(false);
      });
      return;
    }

    audio.pause();
  }, [activeTrack, isPlaying, setPlaying]);

  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      audio?.pause();
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.pause();
    reset();
  }, [pathname, reset]);

  return (
    <>
      {children}
      <audio ref={audioRef} preload="none" hidden aria-hidden="true" />
    </>
  );
}