import { create } from "zustand";

export type PreviewTrack = {
  id: string;
  title: string;
  previewSrc: string;
};

export type PreviewPlayerState = {
  activeTrack: PreviewTrack | null;
  isPlaying: boolean;
  isReady: boolean;
  duration: number;
  currentTime: number;

  setTrack: (track: PreviewTrack | null) => void;
  setPlaying: (isPlaying: boolean) => void;
  setReady: (isReady: boolean) => void;
  setDuration: (duration: number) => void;
  setCurrentTime: (currentTime: number) => void;

  playTrack: (track: PreviewTrack) => void;
  pause: () => void;
  resume: () => void;
  toggleTrack: (track: PreviewTrack) => void;
  reset: () => void;
};

export const usePreviewPlayerStore = create<PreviewPlayerState>()(
  (set, get) => ({
    activeTrack: null,
    isPlaying: false,
    isReady: false,
    duration: 0,
    currentTime: 0,

    setTrack: (track) =>
      set({
        activeTrack: track,
        isReady: false,
        duration: 0,
        currentTime: 0,
      }),

    setPlaying: (isPlaying) => set({ isPlaying }),
    setReady: (isReady) => set({ isReady }),
    setDuration: (duration) => set({ duration }),
    setCurrentTime: (currentTime) => set({ currentTime }),

    playTrack: (track) => {
      set({
        activeTrack: track,
        isPlaying: true,
        isReady: false,
        duration: 0,
        currentTime: 0,
      });
    },

    pause: () => set({ isPlaying: false }),

    resume: () => {
      const { activeTrack } = get();
      if (!activeTrack) return;
      set({ isPlaying: true });
    },

    toggleTrack: (track) => {
      const { activeTrack, isPlaying } = get();

      if (activeTrack?.id === track.id) {
        set({ isPlaying: !isPlaying });
        return;
      }

      set({
        activeTrack: track,
        isPlaying: true,
        isReady: false,
        duration: 0,
        currentTime: 0,
      });
    },

    reset: () =>
      set({
        activeTrack: null,
        isPlaying: false,
        isReady: false,
        duration: 0,
        currentTime: 0,
      }),
  })
);