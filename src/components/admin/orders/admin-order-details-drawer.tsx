"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CreditCard,
  Download,
  Info,
  ReceiptText,
  User,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils/utils";

export type AdminOrder = {
  id: string;
  customerName: string;
  customerEmail: string;
  beatName: string;
  licenseType: string;
  amount: number;
  paymentMethod: string;
  status: "Paid" | "Pending" | "Failed";
  date: string;
};

type AdminOrderDetailsDrawerProps = {
  order: AdminOrder | null;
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

export function AdminOrderDetailsDrawer({
  order,
  onClose,
}: AdminOrderDetailsDrawerProps) {
  return (
    <AnimatePresence>
      {order && (
        <>
          <motion.button
            type="button"
            onClick={onClose}
            className="fixed inset-0 z-80 bg-black/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              duration: 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="fixed right-0 top-0 z-90 flex h-dvh w-full max-w-xl flex-col border-l border-white/10 bg-[#050706]/95 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15">
                  <ReceiptText className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-semibold text-white">
                    Order Details
                  </h2>

                  <p className="mt-1 text-xs text-white/40">
                    {order.id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-white/60 transition-colors hover:text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
              <div className="space-y-8">
                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <User className="h-4 w-4 text-primary" />

                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                      Customer Information
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-sm font-bold text-primary">
                      {getInitials(order.customerName)}
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate text-base font-semibold text-white">
                        {order.customerName}
                      </h4>

                      <p className="mt-1 truncate text-sm text-white/45">
                        {order.customerEmail}
                      </p>
                    </div>
                  </div>
                </section>

                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" />

                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                      Order Information
                    </h3>
                  </div>

                  <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
                    {[
                      ["Order ID", order.id],
                      ["Beat Name", order.beatName],
                      ["License Type", order.licenseType],
                      ["Date", order.date],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4 last:border-b-0"
                      >
                        <span className="text-sm text-white/45">
                          {label}
                        </span>

                        <span className="text-right text-sm font-semibold text-white">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <div className="mb-4 flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" />

                    <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
                      Payment Details
                    </h3>
                  </div>

                  <div className="rounded-3xl border border-primary/20 bg-primary/10 p-4">
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-sm text-white/55">
                        Amount
                      </span>

                      <span className="font-heading text-3xl font-semibold text-primary">
                        ${order.amount.toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4">
                      <span className="text-sm text-white/55">
                        Payment Method
                      </span>

                      <span className="text-right text-sm font-semibold text-white">
                        {order.paymentMethod}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4">
                      <span className="text-sm text-white/55">
                        Status
                      </span>

                      <span
                        className={cn(
                          "rounded-full px-3 py-1 text-xs font-semibold",
                          order.status === "Paid" &&
                            "bg-primary text-white",
                          order.status === "Pending" &&
                            "bg-yellow-500 text-black",
                          order.status === "Failed" &&
                            "bg-red-500 text-white"
                        )}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            <div className="border-t border-white/10 px-6 py-5">
              <button
                type="button"
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-primary/30 bg-primary/10 px-5 py-4 text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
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