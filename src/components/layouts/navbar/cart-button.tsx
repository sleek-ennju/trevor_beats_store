import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type CartButtonProps = {
  count?: number;
  className?: string;
};

export function CartButton({
  count = 0,
  className,
}: CartButtonProps) {
  return (
    <Link
      href="/cart"
      aria-label={count > 0 ? `Cart with ${count} items` : "Open cart"}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full",
        "text-foreground transition-all duration-200 hover:scale-[1.03] hover:text-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
    >
      <ShoppingCart className="h-6 w-6" strokeWidth={2} />

      {count > 0 && (
        <span
          className={cn(
            "absolute right-0 top-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full",
            "bg-red-500 px-1 text-[10px] font-semibold text-white"
          )}
        >
          {count}
        </span>
      )}
    </Link>
  );
}