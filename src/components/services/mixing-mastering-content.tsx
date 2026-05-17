"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Coins,
  FileAudio,
  PenLine,
} from "lucide-react";

import {
  submitMixMastering,
  type ServicePaymentMethod,
} from "@/lib/api/services-api";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

const BASE_PRICE = 125;
const BACKUP_PRICE = 25;

const MIXING_MASTERING_DRAFT_KEY = "trevorbeats-mixing-mastering-draft";

type FormState = {
  fullname: string;
  email: string;
  description: string;
  backup: boolean;
};

const initialForm: FormState = {
  fullname: "",
  email: "",
  description: "",
  backup: false,
};

function formatUSD(value: number) {
  return `$${value.toFixed(2)}`;
}

export function MixingMasteringContent() {
    const router = useRouter();

    const token = useAuthStore((state) => state.token);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const showToast = useCartToastStore((state) => state.showToast);

    const [form, setForm] = useState<FormState>(initialForm);
    const [checkoutStarted, setCheckoutStarted] = useState(false);
    const [processingMethod, setProcessingMethod] = useState<ServicePaymentMethod | null>(null);



    useEffect(() => {
        const savedDraft = sessionStorage.getItem(MIXING_MASTERING_DRAFT_KEY);

        if (!savedDraft) return;

        try {
            const parsed = JSON.parse(savedDraft) as FormState;
            setForm(parsed);
        } catch {
            sessionStorage.removeItem(MIXING_MASTERING_DRAFT_KEY);
        }
    }, []);

    const amount = useMemo(() => {
        return form.backup ? BASE_PRICE + BACKUP_PRICE : BASE_PRICE;
    }, [form.backup]);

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
        if (!form.fullname.trim()) return "Please enter your artist name/full name";
        if (!form.email.trim()) return "Please enter your email";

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
            MIXING_MASTERING_DRAFT_KEY,
            JSON.stringify(form)
        );

        showToast("Please sign in to book this service");
        router.push("/login?redirect=/services/mixing-and-mastering");
        return;
        }

        setCheckoutStarted(true);
    };

    const handlePayment = async (paymentMethod: ServicePaymentMethod) => {
        const error = validateForm();

        if (error) {
        showToast(error);
        setCheckoutStarted(false);
        return;
        }

        if (!token) {
        showToast("Please sign in again to continue");
        router.push("/login?redirect=/services/mixing-and-mastering");
        return;
        }

        try {
        setProcessingMethod(paymentMethod);

        const response = await submitMixMastering(
            {
            fullname: form.fullname.trim(),
            email: form.email.trim(),
            currency: "USD",
            amount,
            description: form.description.trim(),
            service_type: "mix_mastering",
            backup: form.backup,
            payment_method: paymentMethod,
            },
            token
        );

        showToast(response.data.message || "Payment initiated successfully");

        if (response.data.payment_url) {
            sessionStorage.removeItem(MIXING_MASTERING_DRAFT_KEY);
            window.location.href = response.data.payment_url;
            return;
        }

        showToast("Payment link was not returned");
        } catch (error: unknown) {
        const message =
            error instanceof Error ? error.message : "Could not submit service";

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
              src="/essentials/service-mixing.png"
              alt="Mixing and mastering"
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
              Mixing & Mastering
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              Get your track professionally mixed and mastered for a cleaner,
              louder, and more polished sound.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Turnaround time: 3–4 business days",
                "Files needed: beat stems + vocal stems",
                "Free revisions: up to 3",
                "Email files and receipts to Trevor Beats",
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
            Kindly fill out the form below and review your service summary
            before checkout.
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
                  onChange={(e) => updateForm("fullname", e.target.value)}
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
                  onChange={(e) => updateForm("email", e.target.value)}
                  placeholder="Enter email"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Description optional
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                  placeholder="Leave a personalized description of what you want here..."
                  rows={6}
                  className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Need Backup?
                </label>

                <div className="mt-2 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => updateForm("backup", true)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                      form.backup
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Yes
                  </button>

                  <button
                    type="button"
                    onClick={() => updateForm("backup", false)}
                    className={cn(
                      "rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                      !form.backup
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:text-foreground"
                    )}
                  >
                    No
                  </button>
                </div>

                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Selecting “Yes” adds an extra {formatUSD(BACKUP_PRICE)} backup
                  handling fee to the mixing and mastering service.
                </p>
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
                <span className="text-muted-foreground">Service</span>
                <span className="font-medium text-foreground">
                  Mixing & Mastering
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Base Price</span>
                <span className="font-medium text-foreground">
                  {formatUSD(BASE_PRICE)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Backup</span>
                <span className="font-medium text-foreground">
                  {form.backup ? formatUSD(BACKUP_PRICE) : "No backup"}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4 text-lg">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-semibold text-primary">
                  {formatUSD(amount)}
                </span>
              </div>
            </div>

            {!checkoutStarted ? (
              <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/10 p-4 text-xs leading-6 text-muted-foreground">
                Payment options will appear here after you complete the form.
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("stripe")}
                  className="group flex w-full items-center justify-center rounded-xl border border-[#635BFF]/15 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#635BFF]/35 hover:shadow-[0_0_25px_rgba(99,91,255,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:bg-[#0F1115]"
                >
                  {processingMethod === "stripe" ? (
                    <span className="font-semibold text-foreground">
                      Preparing Stripe checkout...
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
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("paystack")}
                  className="group flex w-full items-center justify-center rounded-xl border border-[#00C3F7]/15 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#00C3F7]/35 hover:shadow-[0_0_25px_rgba(0,195,247,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:bg-[#0F1115]"
                >
                  {processingMethod === "paystack" ? (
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
                  Recommended for Naira payments, Nigerian cards, transfers, and
                  local checkout.
                </p>

                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("paypal")}
                  className="group flex w-full items-center justify-center rounded-xl bg-[#ffc439] px-4 py-4 shadow-inner shadow-black/5 transition-all duration-300 hover:shadow-[0_0_22px_rgba(255,196,57,0.35)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
                >
                  {processingMethod === "paypal" ? (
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
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("crypto")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                >
                  <Coins className="h-5 w-5" />
                  {processingMethod === "crypto"
                    ? "Preparing crypto checkout..."
                    : "Pay with Crypto"}
                </button>

                <button
                  type="button"
                  onClick={() => setCheckoutStarted(false)}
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
              <FileAudio className="h-6 w-6" />
            </div>

            <div>
              <h2 className="font-heading text-xl font-semibold text-foreground">
                What to send after booking
              </h2>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                After payment, send your beat stems, vocal stems, reference mix,
                and payment receipt to Trevor Beats so the mixing process can
                begin.
              </p>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}