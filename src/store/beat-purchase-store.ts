import { create } from "zustand";

export type SelectedLicense = {
  id: string;
  name: string;
  price: number;
};

type SelectedBeat = {
  id: string;
  slug: string;
  title: string;
  producer: string;
  artworkSrc: string;
  previewSrc: string;
};

type BeatPurchaseState = {
  selectedBeat: SelectedBeat | null;
  selectedLicense: SelectedLicense | null;

  setSelectedBeat: (beat: SelectedBeat | null) => void;
  setSelectedLicense: (license: SelectedLicense | null) => void;
  clearSelection: () => void;
};

export const useBeatPurchaseStore = create<BeatPurchaseState>()((set) => ({
  selectedBeat: null,
  selectedLicense: null,

  setSelectedBeat: (beat) => set({ selectedBeat: beat }),
  setSelectedLicense: (license) => set({ selectedLicense: license }),

  clearSelection: () =>
    set({
      selectedBeat: null,
      selectedLicense: null,
    }),
}));