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
  queue: PreviewTrack[];
  isPlaying: boolean;
  isReady: boolean;
  duration: number;
  currentTime: number;
  volume: number;

  setQueue: (queue: PreviewTrack[]) => void;
  setTrack: (track: PreviewTrack | null) => void;
  setPlaying: (isPlaying: boolean) => void;
  setReady: (isReady: boolean) => void;
  setDuration: (duration: number) => void;
  setCurrentTime: (currentTime: number) => void;
  setVolume: (volume: number) => void;

  playTrack: (track: PreviewTrack, queue?: PreviewTrack[]) => void;
  pause: () => void;
  resume: () => void;
  toggleTrack: (track: PreviewTrack, queue?: PreviewTrack[]) => void;
  seekTo: (time: number) => void;

  playNext: () => void;
  playPrevious: () => void;
  hasNextTrack: () => boolean;
  hasPreviousTrack: () => boolean;

  reset: () => void;
};

function getTrackIndex(queue: PreviewTrack[], track: PreviewTrack | null) {
  if (!track) return -1;
  return queue.findIndex((item) => item.id === track.id);
}

export const usePreviewPlayerStore = create<PreviewPlayerState>()((set, get) => ({
  activeTrack: null,
  queue: [],
  isPlaying: false,
  isReady: false,
  duration: 0,
  currentTime: 0,
  volume: 1,

  setQueue: (queue) => set({ queue }),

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

  playTrack: (track, queue) => {
    set({
      activeTrack: track,
      queue: queue?.length ? queue : get().queue,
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

  toggleTrack: (track, queue) => {
    const { activeTrack, isPlaying } = get();

    if (queue?.length) {
      set({ queue });
    }

    if (activeTrack?.slug === track.slug) {
      set({ isPlaying: !isPlaying });
      return;
    }

    set({
      activeTrack: track,
      queue: queue?.length ? queue : get().queue,
      isPlaying: true,
      isReady: false,
      duration: 0,
      currentTime: 0,
    });
  },

  seekTo: (time) => set({ currentTime: time }),

  hasNextTrack: () => {
    const { queue, activeTrack } = get();
    const currentIndex = getTrackIndex(queue, activeTrack);

    return currentIndex >= 0 && currentIndex < queue.length - 1;
  },

  hasPreviousTrack: () => {
    const { queue, activeTrack } = get();
    const currentIndex = getTrackIndex(queue, activeTrack);

    return currentIndex > 0;
  },

  playNext: () => {
    const { queue, activeTrack } = get();
    const currentIndex = getTrackIndex(queue, activeTrack);

    if (currentIndex < 0 || currentIndex >= queue.length - 1) {
      return;
    }

    const nextTrack = queue[currentIndex + 1];

    set({
      activeTrack: nextTrack,
      isPlaying: true,
      isReady: false,
      duration: 0,
      currentTime: 0,
    });
  },

  playPrevious: () => {
    const { queue, activeTrack, currentTime } = get();
    const currentIndex = getTrackIndex(queue, activeTrack);

    if (currentTime > 3) {
      set({ currentTime: 0 });
      return;
    }

    if (currentIndex <= 0) {
      return;
    }

    const previousTrack = queue[currentIndex - 1];

    set({
      activeTrack: previousTrack,
      isPlaying: true,
      isReady: false,
      duration: 0,
      currentTime: 0,
    });
  },

  reset: () =>
    set({
      activeTrack: null,
      queue: [],
      isPlaying: false,
      isReady: false,
      duration: 0,
      currentTime: 0,
      volume: 1,
    }),
}));