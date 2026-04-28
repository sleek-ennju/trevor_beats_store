import { create } from "zustand";

type SoulTransferState = {
  triggerKey: number;
  trigger: () => void;
};

export const useSoulTransferStore = create<SoulTransferState>()((set) => ({
  triggerKey: 0,
  trigger: () =>
    set((state) => ({
      triggerKey: state.triggerKey + 1,
    })),
}));