"use client";

import { Link } from "@/i18n/navigation";
import { XCircle } from "lucide-react";
import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics/analytics";

export default function PaymentCancelPage() {
  useEffect(() => {
    trackEvent("payment_cancelled", { checkout_type: "beat_license" });
  }, []);

  return (
    <main className="mx-auto flex min-h-[70svh] w-full max-w-3xl items-center justify-center px-4 py-16">
      <section className="w-full rounded-3xl border border-border bg-card/80 px-6 py-14 text-center">
        <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-500">
          <XCircle className="h-8 w-8" />
        </div>

        <h1 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
          Payment Cancelled
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base">
          Your payment was cancelled. Your selected beat licenses are still in
          your cart.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/cart?checkout=true"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Try Again
          </Link>

          <Link
            href="/beats"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Browse Beats
          </Link>
        </div>
      </section>
    </main>
  );
}
