import { create } from "zustand";

export type PreviewTrack = {
  id: string;
  slug: string;
  title: string;
  producer: string;
  artworkSrc: string;
  previewSrc: string;
};

type PreviewPlayerState = {
  activeTrack: PreviewTrack | null;
  isPlaying: boolean;
  isReady: boolean;
  duration: number;
  currentTime: number;
  volume: number;

  setTrack: (track: PreviewTrack | null) => void;
  setPlaying: (isPlaying: boolean) => void;
  setReady: (isReady: boolean) => void;
  setDuration: (duration: number) => void;
  setCurrentTime: (currentTime: number) => void;
  setVolume: (volume: number) => void;

  playTrack: (track: PreviewTrack) => void;
  pause: () => void;
  resume: () => void;
  toggleTrack: (track: PreviewTrack) => void;
  seekTo: (time: number) => void;
  reset: () => void;
};

export const usePreviewPlayerStore = create<PreviewPlayerState>()((set, get) => ({
  activeTrack: null,
  isPlaying: false,
  isReady: false,
  duration: 0,
  currentTime: 0,
  volume: 1,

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
  setVolume: (volume) => set({ volume }),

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

  seekTo: (time) => set({ currentTime: time }),

  reset: () =>
    set({
      activeTrack: null,
      isPlaying: false,
      isReady: false,
      duration: 0,
      currentTime: 0,
      volume: 1,
    }),
}));