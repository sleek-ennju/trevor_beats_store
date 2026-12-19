"use client";

import Image from "@/components/ui/smart-image";
import { AnimatePresence, motion } from "framer-motion";
import {
  CreditCard,
  Download,
  FileAudio,
  Info,
  Loader2,
  ReceiptText,
  User,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";
import type { AdminSingleOrder } from "@/lib/api/admin-orders-api";
import { generateOrderInvoicePdf } from "@/lib/utils/generate-order-invoice-pdf";

type AdminOrderDetailsDrawerProps = {
  order: AdminSingleOrder | null;
  loading: boolean;
  onClose: () => void;
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function formatUSD(value: string | number) {
  return `$${Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatStatus(status: string) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function AdminOrderDetailsDrawer({
  order,
  loading,
  onClose,
}: AdminOrderDetailsDrawerProps) {
  return (
    <AnimatePresence>
      {(order || loading) && (
        <>
          <motion.button
            type="button"
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-label="Close order details overlay"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed right-0 top-0 z-90 flex h-dvh w-full max-w-2xl flex-col border-l border-slate-200/90 dark:border-white/10 bg-white/95 shadow-2xl backdrop-blur-2xl dark:bg-[#07100b]/95"
          >
            <div className="flex items-center justify-between border-b border-slate-200/90 dark:border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <ReceiptText className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-slate-950 dark:text-white">
                    Order Details
                  </h2>

                  <p className="mt-1 text-xs text-slate-500 dark:text-white/40">
                    {order?.reference ?? "Loading order..."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 text-slate-600 dark:text-white/60 transition-colors hover:text-primary disabled:pointer-events-none disabled:opacity-50"
                aria-label="Close order details"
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
                      Loading order details...
                    </p>
                  </div>
                </div>
              ) : order ? (
                <div className="space-y-8">
                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <User className="h-4 w-4 text-primary" />

                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                        Customer Information
                      </h3>
                    </div>

                    <div className="flex items-center gap-4 rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-sm font-bold text-primary">
                        {getInitials(order.customer_name)}
                      </div>

                      <div className="min-w-0">
                        <h4 className="truncate text-base font-semibold text-slate-950 dark:text-white">
                          {order.customer_name}
                        </h4>

                        <p className="mt-1 truncate text-sm text-slate-500 dark:text-white/45">
                          {order.customer_email}
                        </p>

                        {order.customer_phone && (
                          <p className="mt-1 truncate text-xs text-slate-400 dark:text-white/35">
                            {order.customer_phone}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <Info className="h-4 w-4 text-primary" />

                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                        Order Summary
                      </h3>
                    </div>

                    <div className="overflow-hidden rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4">
                      {[
                        ["Reference", order.reference],
                        ["Status", formatStatus(order.status)],
                        ["Payment", order.payment_method],
                        ["Subtotal", formatUSD(order.subtotal)],
                        ["Total", formatUSD(order.total_amount)],
                        ["Items", String(order.total_items)],
                        ["Created", order.created_at_formatted || formatDate(order.created_at)],
                      ].map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-center justify-between gap-4 border-b border-slate-200/90 dark:border-white/10 px-4 py-4 last:border-b-0"
                        >
                          <span className="text-sm text-slate-500 dark:text-white/45">{label}</span>

                          <span className="max-w-[58%] truncate text-right text-sm font-semibold capitalize text-slate-950 dark:text-white">
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <div className="mb-4 flex items-center gap-2">
                      <FileAudio className="h-4 w-4 text-primary" />

                      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                        Order Items
                      </h3>
                    </div>

                    <div className="space-y-4">
                      {order.items.map((item) => (
                        <article
                          key={item.uuid}
                          className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-white/90 dark:bg-white/4 p-4"
                        >
                          <div className="flex gap-4">
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/10">
                              <Image
                                src={item.beat_image}
                                alt={item.beat_title}
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <h4 className="truncate font-heading text-lg font-semibold text-slate-950 dark:text-white">
                                {item.beat_title}
                              </h4>

                              <p className="mt-1 truncate text-sm text-slate-500 dark:text-white/45">
                                {item.license_tier_display}
                              </p>

                              <p className="mt-2 text-sm font-semibold text-primary">
                                {formatUSD(item.price)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <InfoPill label="Genre" value={item.beat_genre} />
                            <InfoPill label="Mood" value={item.beat_mood} />
                            <InfoPill label="Key" value={item.beat_key} />
                            <InfoPill label="BPM" value={String(item.beat_bpm)} />
                            <InfoPill label="Duration" value={item.beat_duration} />
                            <InfoPill label="License Key" value={item.license_key} />
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>

                  {order.transaction && (
                    <section>
                      <div className="mb-4 flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-primary" />

                        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600 dark:text-white/55">
                          Transaction Details
                        </h3>
                      </div>

                      <div className="rounded-3xl border border-primary/20 bg-primary/10 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <span className="text-sm text-slate-600 dark:text-white/55">Amount</span>

                          <span className="font-heading text-3xl font-semibold text-primary">
                            {Number(order.transaction.amount).toLocaleString(
                              "en-US",
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              }
                            )}{" "}
                            {order.transaction.currency}
                          </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          <span className="text-sm text-slate-600 dark:text-white/55">
                            Gateway
                          </span>

                          <span className="text-right text-sm font-semibold capitalize text-slate-950 dark:text-white">
                            {order.transaction.payment_gateway}
                          </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          <span className="text-sm text-slate-600 dark:text-white/55">
                            Status
                          </span>

                          <span
                            className={cn(
                              "rounded-full px-3 py-1 text-xs font-semibold",
                              order.transaction.status === "paid" &&
                                "bg-primary text-white",
                              order.transaction.status === "pending" &&
                                "bg-yellow-500 text-black",
                              order.transaction.status === "failed" &&
                                "bg-red-500 text-slate-950 dark:text-white"
                            )}
                          >
                            {formatStatus(order.transaction.status)}
                          </span>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-4">
                          <span className="text-sm text-slate-600 dark:text-white/55">
                            Reference
                          </span>

                          <span className="max-w-[58%] truncate text-right text-sm font-semibold text-slate-950 dark:text-white">
                            {order.transaction.reference}
                          </span>
                        </div>
                      </div>
                    </section>
                  )}
                </div>
              ) : null}
            </div>

            <div className="border-t border-slate-200/90 dark:border-white/10 px-6 py-5">
              <button
                type="button"
                disabled={!order || loading}
                onClick={() => {
                  if (!order) return;

                  generateOrderInvoicePdf(order);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-5 py-4 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white disabled:pointer-events-none disabled:opacity-50"
              >
                <Download className="h-4 w-4" />
                Download Invoice
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-black/20 p-3">
      <p className="text-[0.65rem] uppercase tracking-[0.16em] text-slate-400 dark:text-white/35">
        {label}
      </p>

      <p className="mt-1 truncate text-sm font-semibold text-slate-950 dark:text-white">{value}</p>
    </div>
  );
}
