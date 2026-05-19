"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "@/i18n/navigation";
import {
  BarChart3,
  CheckCircle2,
  Coins,
  Megaphone,
  PenLine,
  Radio,
  Users,
} from "lucide-react";

import {
  submitPromotion,
  type ServicePaymentMethod,
} from "@/lib/api/services-api";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";

const PROMOTION_DRAFT_KEY = "trevorbeats-promotion-draft";

const promotionTiers = {
  tier_1: {
    label: "Tier 1",
    name: "Motion Campaign",
    price: 450,
    description:
      "Your song gets injected directly into Trevor’s audience ecosystem for 2 weeks straight.",
  },
  tier_2: {
    label: "Tier 2",
    name: "Mass Motion Campaign",
    price: 1900,
    description:
      "Everything inside Motion Campaign, multiplied across creators, pages, communities, influencers, and content accounts.",
  },
} as const;

type PromotionType = keyof typeof promotionTiers;

type FormState = {
  fullname: string;
  email: string;
  trackTitle: string;
  trackLink: string;
  promotionType: PromotionType;
  message: string;
};

const initialForm: FormState = {
  fullname: "",
  email: "",
  trackTitle: "",
  trackLink: "",
  promotionType: "tier_1",
  message: "",
};

function formatUSD(value: number) {
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function MusicPromotionContent() {
  const router = useRouter();

  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const showToast = useCartToastStore((state) => state.showToast);

  const [form, setForm] = useState<FormState>(initialForm);
  const [checkoutStarted, setCheckoutStarted] = useState(false);
  const [processingMethod, setProcessingMethod] =
    useState<ServicePaymentMethod | null>(null);

  const selectedTier = promotionTiers[form.promotionType];

  const amount = useMemo(() => selectedTier.price, [selectedTier.price]);

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(PROMOTION_DRAFT_KEY);

    if (!savedDraft) return;

    try {
      const parsed = JSON.parse(savedDraft) as FormState;
      setForm(parsed);
    } catch {
      sessionStorage.removeItem(PROMOTION_DRAFT_KEY);
    }
  }, []);

  const updateForm = <K extends keyof FormState>(
    key: K,
    value: FormState[K],
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));

    setCheckoutStarted(false);
  };

  const validateForm = () => {
    if (!form.fullname.trim()) return "Please enter your full name";
    if (!form.email.trim()) return "Please enter your email";
    if (!form.trackTitle.trim()) return "Please enter your track title";
    if (!form.trackLink.trim()) return "Please enter your track link";

    return "";
  };

  const handleProceed = () => {
    const error = validateForm();

    if (error) {
      showToast(error);
      return;
    }

    if (!isAuthenticated) {
      sessionStorage.setItem(PROMOTION_DRAFT_KEY, JSON.stringify(form));

      showToast("Please sign in to book this campaign");
      router.push("/login?redirect=/services/music-promotion");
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
      router.push("/login?redirect=/services/music-promotion");
      return;
    }

    try {
      setProcessingMethod(paymentMethod);

      const response = await submitPromotion(
        {
          fullname: form.fullname.trim(),
          email: form.email.trim(),
          track_title: form.trackTitle.trim(),
          track_link: form.trackLink.trim(),
          promotion_type: form.promotionType,
          currency: "USD",
          amount,
          message: form.message.trim(),
          service_type: "promotions",
          backup: false,
          payment_method: paymentMethod,
        },
        token,
      );

      showToast(response.data.message || "Payment initiated successfully");

      if (response.data.payment_url) {
        sessionStorage.removeItem(PROMOTION_DRAFT_KEY);
        window.location.href = response.data.payment_url;
        return;
      }

      showToast("Payment link was not returned");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not submit promotion";

      showToast(message);
    } finally {
      setProcessingMethod(null);
    }
  };

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <section className="relative overflow-hidden rounded-3xl p-6 md:p-8">
          <div className="absolute inset-0">
            <Image
              src="/essentials/services-hero-bg.jpg"
              alt="Music promotion campaign"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </div>

          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,166,84,0.48)_0%,rgba(10,10,10,0.78)_44%,rgba(10,10,10,0.38)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(30,166,84,0.28),transparent_45%)]" />

          <div className="relative z-10 max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              Music Promotion
            </p>

            <h1 className="font-heading text-3xl font-semibold text-white md:text-5xl">
              Promote Your Music to a Wider Audience
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/82 md:text-base">
              Put your track in front of the right listeners and create visible
              motion around your sound.
            </p>
          </div>
        </section>

        <section className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              title: "Targeted Promotion",
              text: "Strategic exposure around your sound, niche, and audience.",
              icon: Megaphone,
            },
            {
              title: "Platform Exposure",
              text: "Push across Trevor’s platforms, communities, and audience touchpoints.",
              icon: Radio,
            },
            {
              title: "Social Proof",
              text: "Build familiarity, conversations, and visible traction around your song.",
              icon: BarChart3,
            },
          ].map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-border bg-card/80 p-5"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" />
              </div>

              <h3 className="font-heading text-base font-semibold text-foreground">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.text}
              </p>
            </article>
          ))}
        </section>

        <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_420px]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleProceed();
            }}
            className="rounded-3xl border border-border bg-card/80 p-5 md:p-6"
          >
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              Choose Your Campaign
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Select the promotion level that matches how much motion you want
              around your track.
            </p>

            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {(
                Object.entries(promotionTiers) as [
                  PromotionType,
                  (typeof promotionTiers)[PromotionType],
                ][]
              ).map(([key, tier]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateForm("promotionType", key)}
                  className={cn(
                    "rounded-2xl border p-5 text-left transition-all duration-300",
                    form.promotionType === key
                      ? "border-primary bg-primary/10 shadow-[0_0_24px_rgba(34,197,94,0.10)]"
                      : "border-border bg-background/50 hover:border-primary/40",
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                        {tier.label}
                      </p>

                      <h3 className="mt-2 font-heading text-lg font-semibold text-foreground">
                        {tier.name}
                      </h3>
                    </div>

                    <p className="shrink-0 text-lg font-semibold text-primary">
                      {formatUSD(tier.price)}
                    </p>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {tier.description}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Full Name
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
                  Track Title
                </label>
                <input
                  value={form.trackTitle}
                  onChange={(e) => updateForm("trackTitle", e.target.value)}
                  placeholder="e.g. Busy Man"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Track Link
                </label>
                <input
                  value={form.trackLink}
                  onChange={(e) => updateForm("trackLink", e.target.value)}
                  placeholder="Paste Spotify, Audiomack, YouTube, or file link"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-muted-foreground">
                Message optional
              </label>

              <textarea
                value={form.message}
                onChange={(e) => updateForm("message", e.target.value)}
                placeholder="Tell Trevor about your song, target audience, or campaign goals..."
                rows={5}
                className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Proceed to Payment
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-border bg-card/80 p-5 md:p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Campaign Summary
              </h2>

              <PenLine className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Campaign</span>
                <span className="text-right font-medium text-foreground">
                  {selectedTier.name}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Track</span>
                <span className="max-w-40 truncate text-right font-medium text-foreground">
                  {form.trackTitle || "Not provided"}
                </span>
              </div>

              <div className="rounded-2xl border border-border bg-background/50 p-4">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {form.promotionType === "tier_1" ? (
                    <Users className="h-5 w-5" />
                  ) : (
                    <Megaphone className="h-5 w-5" />
                  )}
                </div>

                <p className="text-sm leading-6 text-muted-foreground">
                  {selectedTier.description}
                </p>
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
                Payment options will appear here after you complete the campaign
                form.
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
                  Edit campaign details
                </button>
              </div>
            )}
          </aside>
        </section>

        <section className="mt-10 rounded-3xl border border-border bg-card/70 p-6">
          <div className="flex items-start gap-4">
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CheckCircle2 className="h-6 w-6" />
            </div>

            <div>
              <h2 className="font-heading text-xl font-semibold text-foreground">
                What happens after payment?
              </h2>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Trevor Beats will review your track, audience direction, and
                selected campaign type, then begin organizing your promotion
                rollout.
              </p>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
