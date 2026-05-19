"use client";

import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ShoppingCart, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@/lib/utils/utils";
import { useCartStore } from "@/store/cart-store";

type CartButtonProps = {
  className?: string;
};

function formatUSD(value: number) {
  return `$${value.toFixed(2)}`;
}

export function CartButton({ className }: CartButtonProps) {
  const t = useTranslations("CartButton");

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const items = useCartStore((state) => state.items);
  const removeFromCart = useCartStore((state) => state.removeFromCart);

  const count = items.length;
  const total = items.reduce((acc, item) => acc + item.price, 0);
  const previewItems = items.slice(0, 3);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current) return;

      if (!rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <motion.button
        key={`cart-button-${count}`}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={count > 0 ? t("cartWithItems", { count }) : t("openCart")}
        aria-expanded={open}
        initial={{ scale: 0.96 }}
        animate={{ scale: [0.96, 1.1, 1] }}
        transition={{ duration: 0.38, ease: "easeOut" }}
        className={cn(
          "relative inline-flex h-10 w-10 items-center justify-center rounded-full",
          "text-foreground transition-colors duration-200 hover:text-primary"
        )}
      >
        <AnimatePresence>
          {count > 0 && (
            <motion.span
              key={`cart-pulse-${count}`}
              className="absolute inset-0 rounded-full border border-primary/40"
              initial={{ opacity: 0.75, scale: 0.75 }}
              animate={{ opacity: 0, scale: 1.65 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>

        <ShoppingCart className="h-6 w-6" strokeWidth={2} />

        <AnimatePresence mode="popLayout">
          {count > 0 && (
            <motion.span
              key={`cart-count-${count}`}
              initial={{ scale: 0.4, y: -4, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.4, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 22 }}
              className={cn(
                "absolute right-0 top-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full",
                "bg-red-500 px-1 text-[10px] font-semibold text-white shadow-[0_0_12px_rgba(239,68,68,0.45)]"
              )}
            >
              {count}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className={cn(
              "absolute right-0 top-12 z-70 w-84 overflow-hidden rounded-2xl border border-border bg-card shadow-2xl",
              "max-sm:fixed max-sm:left-4 max-sm:right-4 max-sm:top-20 max-sm:w-auto max-sm:max-h-[75vh] max-sm:overflow-y-auto"
            )}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  {t("yourCart")}
                </h3>

                <p className="text-xs text-muted-foreground">
                  {t("itemCount", { count })}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t("closeMiniCart")}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {count === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm font-medium text-foreground">
                  {t("emptyTitle")}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {t("emptyDescription")}
                </p>

                <Link
                  href="/beats"
                  onClick={() => setOpen(false)}
                  className="mt-5 inline-flex rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  {t("browseBeats")}
                </Link>
              </div>
            ) : (
              <>
                <div className="max-h-72 overflow-y-auto px-4 py-3">
                  <div className="space-y-3">
                    {previewItems.map((item) => (
                      <div
                        key={`${item.id}-${item.licenseId}`}
                        className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/40 p-3"
                      >
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                          <Image
                            src={item.artworkSrc}
                            alt={t("artworkAlt", { title: item.title })}
                            fill
                            className="object-cover"
                            sizes="48px"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {item.title}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            {item.licenseName}
                          </p>

                          <p className="mt-1 text-xs font-semibold text-primary">
                            {formatUSD(item.price)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.id, item.licenseId)
                          }
                          aria-label={t("removeFromCart", {
                            title: item.title,
                          })}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}

                    {items.length > previewItems.length && (
                      <p className="text-center text-xs text-muted-foreground">
                        {t("moreItems", {
                          count: items.length - previewItems.length,
                        })}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border-t border-border px-4 py-4">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {t("total")}
                    </span>

                    <span className="text-base font-semibold text-foreground">
                      {formatUSD(total)}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/cart"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-xl border border-border px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                    >
                      {t("viewCart")}
                    </Link>

                    <Link
                      href="/cart?checkout=true"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                    >
                      {t("checkout")}
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}