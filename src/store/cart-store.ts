import { create } from "zustand";

export type CartItem = {
  id: string;
  slug: string;
  title: string;
  producer: string;
  artworkSrc: string;
  previewSrc: string;

  licenseId: string;
  licenseName: string;
  price: number;
};

type CartState = {
  items: CartItem[];

  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string, licenseId: string) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],

  addToCart: (item) => {
    const exists = get().items.find(
      (i) => i.id === item.id && i.licenseId === item.licenseId
    );

    if (exists) return;

    set((state) => ({
      items: [...state.items, item],
    }));
  },

  removeFromCart: (id, licenseId) =>
    set((state) => ({
      items: state.items.filter(
        (i) => !(i.id === id && i.licenseId === licenseId)
      ),
    })),

  clearCart: () => set({ items: [] }),
}));