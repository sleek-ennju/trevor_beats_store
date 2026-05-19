import type { Metadata } from "next";
import CartContent from "./cart-content";

export const metadata: Metadata = {
  title: "Cart",
  description:
    "Review your selected beat licenses and proceed to checkout on Trevor Beats.",
  alternates: {
    canonical: "/cart",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function CartPage() {
  return <CartContent />;
}