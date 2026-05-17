"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CheckCircle2, Coins, FileText, PenLine } from "lucide-react";

import {
  submitSongwriting,
  type ServicePaymentMethod,
} from "@/lib/api/services-api";
import { Container } from "@/components/ui/container";

import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

const PRICE_PER_SONG = 75;
const SONGWRITING_DRAFT_KEY = "trevorbeats-songwriting-draft";

type FormState = {
  fullname: string;
  email: string;
  phone: string;
  numberSongs: number;
};

const initialForm: FormState = {
  fullname: "",
  email: "",
  phone: "",
  numberSongs: 1,
};

function formatUSD(value: number) {
  return `$${value.toFixed(2)}`;
}

export function SongwritingContent() {
  const router = useRouter();

  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const showToast = useCartToastStore((state) => state.showToast);

  const [form, setForm] = useState<FormState>(initialForm);

  const [checkoutStarted, setCheckoutStarted] = useState(false);

  const [processingMethod, setProcessingMethod] =
    useState<ServicePaymentMethod | null>(null);

  const amount = useMemo(() => {
    return form.numberSongs * PRICE_PER_SONG;
  }, [form.numberSongs]);

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(
      SONGWRITING_DRAFT_KEY
    );

    if (!savedDraft) return;

    try {
      const parsed = JSON.parse(savedDraft) as FormState;
      setForm(parsed);
    } catch {
      sessionStorage.removeItem(
        SONGWRITING_DRAFT_KEY
      );
    }
  }, []);

  const updateForm = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setCheckoutStarted(false);
  };

  const validateForm = () => {
    if (!form.fullname.trim()) {
      return "Please enter your artist name/full name";
    }

    if (!form.email.trim()) {
      return "Please enter your email";
    }

    if (!form.phone.trim()) {
      return "Please enter your phone number";
    }

    if (!form.numberSongs || form.numberSongs < 1) {
      return "Please enter a valid number of songs";
    }

    return "";
  };

  const handleProceed = () => {
    const error = validateForm();

    if (error) {
      showToast(error);
      return;
    }

    if (!isAuthenticated) {
      sessionStorage.setItem(
        SONGWRITING_DRAFT_KEY,
        JSON.stringify(form)
      );

      showToast("Please sign in to book this service");

      router.push(
        "/login?redirect=/services/songwriting"
      );

      return;
    }

    setCheckoutStarted(true);
  };

  const handlePayment = async (
    paymentMethod: ServicePaymentMethod
  ) => {
    const error = validateForm();

    if (error) {
      showToast(error);
      setCheckoutStarted(false);
      return;
    }

    if (!token) {
      showToast("Please sign in again to continue");

      router.push(
        "/login?redirect=/services/songwriting"
      );

      return;
    }

    try {
      setProcessingMethod(paymentMethod);

      const response = await submitSongwriting(
        {
          fullname: form.fullname.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          numberSongs: form.numberSongs,
          currency: "USD",
          amount,
          service_type: "songwriting",
          backup: false,
          payment_method: paymentMethod,
        },
        token
      );

      showToast(
        response.data.message ||
          "Payment initiated successfully"
      );

      if (response.data.payment_url) {
        sessionStorage.removeItem(
          SONGWRITING_DRAFT_KEY
        );

        window.location.href =
          response.data.payment_url;

        return;
      }

      showToast("Payment link was not returned");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not submit service";

      showToast(message);
    } finally {
      setProcessingMethod(null);
    }
  };

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <section className="grid gap-8 rounded-3xl border border-border bg-card/70 p-5 md:p-7 lg:grid-cols-[320px_1fr] lg:items-center">
          <div className="relative aspect-[1.2/1] overflow-hidden rounded-2xl bg-muted">
            <Image
              src="/essentials/service-songwriting.png"
              alt="Songwriting service"
              fill
              priority
              className="object-cover"
              sizes="320px"
            />
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Trevor Services
            </p>

            <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">
              Songwriting
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              Bring your ideas to life with
              professionally written lyrics and song
              concepts tailored to your style,
              genre, and message.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Custom-written lyrics based on your theme or idea",
                "Song structure: verses, hooks, and bridge",
                "Genre-specific writing direction",
                "Melody guidance optional",
                "2–3 revision rounds",
                "Delivery within 3–5 business days",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-background/50 p-4"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />

                  <p className="text-sm leading-6 text-muted-foreground">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-14 text-center">
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            Want to Book this Service Now?
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Fill out the form below and review
            your songwriting summary before
            checkout.
          </p>
        </section>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleProceed();
            }}
            className="rounded-3xl border border-border bg-card/80 p-5 md:p-6"
          >
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Artist Name / Full Name
                </label>

                <input
                  value={form.fullname}
                  onChange={(e) =>
                    updateForm(
                      "fullname",
                      e.target.value
                    )
                  }
                  placeholder="Enter full name"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Email
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    updateForm(
                      "email",
                      e.target.value
                    )
                  }
                  placeholder="Enter email"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Phone
                </label>

                <input
                  value={form.phone}
                  onChange={(e) =>
                    updateForm(
                      "phone",
                      e.target.value
                    )
                  }
                  placeholder="Enter phone number"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Number of Songs
                </label>

                <input
                  type="number"
                  min={1}
                  value={form.numberSongs}
                  onChange={(e) =>
                    updateForm(
                      "numberSongs",
                      Math.max(
                        1,
                        Number(e.target.value)
                      )
                    )
                  }
                  placeholder="e.g. 2"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Book Now
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-border bg-card/80 p-5 md:p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Service Summary
              </h2>

              <PenLine className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  Service
                </span>

                <span className="font-medium text-foreground">
                  Songwriting
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  Price Per Song
                </span>

                <span className="font-medium text-foreground">
                  {formatUSD(PRICE_PER_SONG)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  Number of Songs
                </span>

                <span className="font-medium text-foreground">
                  {form.numberSongs}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4 text-lg">
                <span className="font-semibold text-foreground">
                  Total
                </span>

                <span className="font-semibold text-primary">
                  {formatUSD(amount)}
                </span>
              </div>
            </div>

            {!checkoutStarted ? (
              <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/10 p-4 text-xs leading-6 text-muted-foreground">
                Payment options will appear here
                after you complete the form.
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={
                    processingMethod !== null
                  }
                  onClick={() =>
                    handlePayment("stripe")
                  }
                  className="group flex w-full items-center justify-center rounded-xl border border-[#635BFF]/15 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#635BFF]/35 hover:shadow-[0_0_25px_rgba(99,91,255,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:bg-[#0F1115]"
                >
                  {processingMethod ===
                  "stripe" ? (
                    <span className="font-semibold text-foreground">
                      Preparing Stripe
                      checkout...
                    </span>
                  ) : (
                    <Image
                      src="/essentials/stripe.svg"
                      alt="Stripe"
                      width={70}
                      height={25}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  disabled={
                    processingMethod !== null
                  }
                  onClick={() =>
                    handlePayment("paystack")
                  }
                  className="group flex w-full items-center justify-center rounded-xl border border-[#00C3F7]/15 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#00C3F7]/35 hover:shadow-[0_0_25px_rgba(0,195,247,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:bg-[#0F1115]"
                >
                  {processingMethod ===
                  "paystack" ? (
                    <span className="font-semibold text-foreground">
                      Connecting to Paystack...
                    </span>
                  ) : (
                    <Image
                      src="/essentials/paystack.svg"
                      alt="Paystack"
                      width={118}
                      height={30}
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </button>

                <p className="-mt-1 px-2 text-center text-[11px] leading-5 text-muted-foreground">
                  Recommended for Naira
                  payments, Nigerian cards,
                  transfers, and local checkout.
                </p>

                <button
                  type="button"
                  disabled={
                    processingMethod !== null
                  }
                  onClick={() =>
                    handlePayment("paypal")
                  }
                  className="group flex w-full items-center justify-center rounded-xl bg-[#ffc439] px-4 py-4 shadow-inner shadow-black/5 transition-all duration-300 hover:shadow-[0_0_22px_rgba(255,196,57,0.35)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
                >
                  {processingMethod ===
                  "paypal" ? (
                    <span className="font-semibold text-[#003087]">
                      Connecting to PayPal...
                    </span>
                  ) : (
                    <Image
                      src="/essentials/paypal-logo.svg"
                      alt="PayPal"
                      width={92}
                      height={26}
                      className="transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  )}
                </button>

                <button
                  type="button"
                  disabled={
                    processingMethod !== null
                  }
                  onClick={() =>
                    handlePayment("crypto")
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                >
                  <Coins className="h-5 w-5" />

                  {processingMethod ===
                  "crypto"
                    ? "Preparing crypto checkout..."
                    : "Pay with Crypto"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCheckoutStarted(false)
                  }
                  className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Edit service details
                </button>
              </div>
            )}
          </aside>
        </section>

        <section className="mt-10 rounded-3xl border border-border bg-card/70 p-6">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FileText className="h-6 w-6" />
            </div>

            <div>
              <h2 className="font-heading text-xl font-semibold text-foreground">
                What happens after booking?
              </h2>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                After payment, Trevor Beats
                will contact you to collect your
                theme, references, preferred
                genre, mood, and any message you
                want the song to communicate.
              </p>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}