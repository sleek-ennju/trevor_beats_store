"use client";

import dynamic from "next/dynamic";
import { useCartToastStore } from "@/store/cart-toast-store";

const CartToast = dynamic(() =>
  import("@/components/cart/cart-toast").then((module) => module.CartToast)
);

export function DeferredCartToast() {
  const message = useCartToastStore((state) => state.message);

  if (!message) return null;

  return <CartToast />;
}
