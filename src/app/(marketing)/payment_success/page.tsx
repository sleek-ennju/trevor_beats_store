"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { verifyPayment } from "@/lib/api/checkout-api";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";

type VerifyState = "loading" | "success" | "failed";

export default function PaymentSuccessPage() {
  const searchParams = useSearchParams();

  const token = useAuthStore((state) => state.token);
  const clearCart = useCartStore((state) => state.clearCart);

  const [state, setState] = useState<VerifyState>("loading");
  const [message, setMessage] = useState("Verifying your payment...");

  const paymentReference = useMemo(() => {
    return (
      searchParams.get("session_id") ||
      searchParams.get("token") ||
      searchParams.get("NP_id")
    );
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;

    const verify = async () => {
      if (!token) {
        setState("failed");
        setMessage("Please sign in again to verify this payment.");
        return;
      }

      if (!paymentReference) {
        setState("failed");
        setMessage("Payment reference was not found.");
        return;
      }

      try {
        const response = await verifyPayment(paymentReference, token);

        if (!isMounted) return;

        if (response.data.status === "completed") {
          clearCart();
          setState("success");
          setMessage(response.data.message || "Payment completed successfully.");
          return;
        }

        setState("failed");
        setMessage(
          response.data.message ||
            `Payment status is ${response.data.status}. Please contact support.`
        );
      } catch (error: unknown) {
        if (!isMounted) return;

        const errorMessage =
          error instanceof Error ? error.message : "Could not verify payment.";

        setState("failed");
        setMessage(errorMessage);
      }
    };

    verify();

    return () => {
      isMounted = false;
    };
  }, [token, paymentReference, clearCart]);

  const isSuccess = state === "success";

  return (
    <main className="mx-auto flex min-h-[70svh] w-full max-w-3xl items-center justify-center px-4 py-16">
      <section className="w-full rounded-3xl border border-border bg-card/80 px-6 py-14 text-center">
        <div className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
          {state === "loading" ? (
            <Loader2 className="h-8 w-8 animate-spin" />
          ) : isSuccess ? (
            <CheckCircle2 className="h-8 w-8" />
          ) : (
            <XCircle className="h-8 w-8 text-red-500" />
          )}
        </div>

        <h1 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
          {state === "loading"
            ? "Verifying Payment"
            : isSuccess
              ? "Payment Successful"
              : "Payment Verification Failed"}
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base">
          {message}
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/beats"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Browse Beats
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 font-semibold text-foreground transition-colors hover:bg-muted"
          >
            Back to Cart
          </Link>
        </div>
      </section>
    </main>
  );
}