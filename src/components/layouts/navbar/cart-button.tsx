"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import { useCartStore } from "@/store/cart-store";

type CartButtonProps = {
  className?: string;
};

export function CartButton({ className }: CartButtonProps) {
  const count = useCartStore((state) => state.items.length);

  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart with ${count} items` : "Open cart"}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center text-foreground transition-transform duration-200 hover:scale-[1.03]",
        className
      )}
    >
      <ShoppingCart className="h-6 w-6" strokeWidth={2} />

      {count > 0 && (
        <span className="absolute right-0 top-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}