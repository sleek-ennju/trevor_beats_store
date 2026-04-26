import { create } from "zustand";
import { persist } from "zustand/middleware";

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

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addToCart: (item) => {
        const exists = get().items.some(
          (cartItem) =>
            cartItem.slug === item.slug &&
            cartItem.licenseId === item.licenseId
        );

        if (exists) return;

        set((state) => ({
          items: [...state.items, item],
        }));
      },

      removeFromCart: (id, licenseId) =>
        set((state) => ({
          items: state.items.filter(
            (item) => !(item.id === id && item.licenseId === licenseId)
          ),
        })),

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "trevor-beats-cart",
    }
  )
);