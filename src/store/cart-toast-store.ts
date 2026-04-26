import { create } from "zustand";

type CartToastState = {
  message: string | null;
  showToast: (message: string) => void;
  hideToast: () => void;
};

let timeoutId: ReturnType<typeof setTimeout> | null = null;

export const useCartToastStore = create<CartToastState>()((set) => ({
  message: null,

  showToast: (message) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    set({ message });

    timeoutId = setTimeout(() => {
      set({ message: null });
      timeoutId = null;
    }, 2500);
  },

  hideToast: () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }

    set({ message: null });
  },
}));