"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Copy,
  ExternalLink,
  Loader2,
  Megaphone,
  Music2,
  ReceiptText,
  User,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import type { AdminSinglePromotion } from "@/lib/api/admin-promotions-api";
import { useCartToastStore } from "@/store/cart-toast-store";

type AdminPromotionDetailsDrawerProps = {
  promotion: AdminSinglePromotion | null;
  loading: boolean;
  onClose: () => void;
};

function formatMoney(value: number, currency: string) {
  return `${currency} ${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function normalizeLink(link: string) {
  if (!link) return "";

  if (link.startsWith("http://") || link.startsWith("https://")) {
    return link;
  }

  return `https://${link}`;
}

export function AdminPromotionDetailsDrawer({
  promotion,
  loading,
  onClose,
}: AdminPromotionDetailsDrawerProps) {
  const showToast = useCartToastStore((state) => state.showToast);

  const trackLink = promotion?.promotion_details.track_link
    ? normalizeLink(promotion.promotion_details.track_link)
    : "";

  const handleCopyEmail = async () => {
    if (!promotion?.user_email) return;

    await navigator.clipboard.writeText(promotion.user_email);
    showToast("Customer email copied");
  };

  return (
    <AnimatePresence>
      {(promotion || loading) && (
        <>
          <motion.button
            type="button"
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close promotion details overlay"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-90 flex h-dvh w-full max-w-2xl flex-col border-l border-slate-200/90 dark:border-white/10 bg-white/95 shadow-2xl backdrop-blur-2xl dark:bg-[#07100b]/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <Megaphone className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                    Promotion Details
                  </h2>

                  <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                    {promotion?.order_number ?? "Loading promotion..."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-50"
                aria-label="Close promotion details"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              {loading ? (
                <div className="flex min-h-112 items-center justify-center">
                  <div className="flex flex-col items-center gap-4 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-slate-500 dark:text-white/45">
                      Loading promotion details...
                    </p>
                  </div>
                </div>
              ) : promotion ? (
                <div className="space-y-8">
                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                        Customer Information
                      </h3>
                    </div>

                    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
                      <h4 className="font-heading text-lg font-semibold text-slate-950 dark:text-white">
                        {promotion.user_name}
                      </h4>

                      <p className="mt-2 text-sm text-slate-500 dark:text-white/45">
                        {promotion.user_email}
                      </p>

                      {promotion.user_phone && (
                        <p className="mt-1 text-sm text-slate-400 dark:text-white/35">
                          {promotion.user_phone}
                        </p>
                      )}
                    </div>
                  </section>

                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <Music2 className="h-4 w-4 text-primary" />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                        Track Information
                      </h3>
                    </div>

                    <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
                        Track Title
                      </p>

                      <h4 className="mt-2 font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                        {promotion.promotion_details.track_title}
                      </h4>

                      <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                        <InfoPill
                          label="Promotion Type"
                          value={promotion.promotion_details.promotion_type}
                        />

                        <InfoPill
                          label="Track Link"
                          value={promotion.promotion_details.track_link}
                        />
                      </div>

                      <div className="mt-5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-4">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
                          Customer Message
                        </p>

                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-white/65">
                          {promotion.promotion_details.message ||
                            promotion.user_notes ||
                            "No message provided."}
                        </p>
                      </div>
                    </div>
                  </section>

                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <ReceiptText className="h-4 w-4 text-primary" />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                        Payment Summary
                      </h3>
                    </div>

                    <div className="rounded-3xl border border-primary/20 bg-primary/10 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-sm text-slate-600 dark:text-white/55">Amount</span>

                        <span className="font-heading text-3xl font-semibold text-primary">
                          {formatMoney(promotion.amount, promotion.currency)}
                        </span>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-4">
                        <span className="text-sm text-slate-600 dark:text-white/55">Status</span>

                        <span
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-semibold",
                            promotion.status === "paid" &&
                              "bg-primary text-white",
                            promotion.status === "pending" &&
                              "bg-yellow-500 text-black",
                            promotion.status === "failed" &&
                              "bg-red-500 text-slate-950 dark:text-white",
                            promotion.status === "processing" &&
                              "bg-blue-500 text-slate-950 dark:text-white",
                            promotion.status === "refund" &&
                              "bg-purple-500 text-slate-950 dark:text-white"
                          )}
                        >
                          {formatStatus(promotion.status)}
                        </span>
                      </div>

                      <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                        <InfoPill label="Order" value={promotion.order_number} />
                        <InfoPill
                          label="Paid At"
                          value={promotion.paid_at ?? "Not paid yet"}
                        />
                        <InfoPill
                          label="Created"
                          value={promotion.created_at_formatted}
                        />
                        <InfoPill
                          label="Revenue Generated"
                          value={formatMoney(
                            promotion.total_revenue_generated,
                            promotion.currency
                          )}
                        />
                      </div>
                    </div>
                  </section>

                  {promotion.admin_notes && (
                    <section>
                      <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
                          Admin Notes
                        </p>

                        <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-white/65">
                          {promotion.admin_notes}
                        </p>
                      </div>
                    </section>
                  )}
                </div>
              ) : null}
            </div>

            <div className="grid gap-3 border-t border-slate-200/90 dark:border-white/10 px-6 py-5 sm:grid-cols-2">
              <button
                type="button"
                disabled={!promotion?.user_email || loading}
                onClick={() => void handleCopyEmail()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 px-5 py-4 text-sm font-semibold text-slate-700 dark:text-white/70 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-50"
              >
                <Copy className="h-4 w-4" />
                Copy Email
              </button>

              <a
                href={trackLink || undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!trackLink || loading}
                className={cn(
                  "inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-5 py-4 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white",
                  (!trackLink || loading) &&
                    "pointer-events-none cursor-not-allowed opacity-50"
                )}
              >
                <ExternalLink className="h-4 w-4" />
                Open Track Link
              </a>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-3">
      <p className="truncate text-[0.65rem] uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
        {label}
      </p>

      <p
        title={value}
        className="mt-1 max-w-full truncate break-all text-sm font-semibold text-slate-950 dark:text-white"
      >
        {value}
      </p>
    </div>
  );
}
