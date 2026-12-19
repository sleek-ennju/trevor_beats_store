"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "@/components/ui/smart-image";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { ArrowLeft, CheckCircle2, Coins, FileText, PenLine } from "lucide-react";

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
  const t = useTranslations("SongwritingPage");

  const router = useRouter();

  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const showToast = useCartToastStore((state) => state.showToast);

  const [form, setForm] = useState<FormState>(initialForm);

  const [checkoutStarted, setCheckoutStarted] = useState(false);

  const [processingMethod, setProcessingMethod] =
    useState<ServicePaymentMethod | null>(null);

  const features = [
    t("hero.features.customLyrics"),
    t("hero.features.structure"),
    t("hero.features.genreDirection"),
    t("hero.features.melodyGuidance"),
    t("hero.features.revisions"),
    t("hero.features.delivery"),
  ];

  const amount = useMemo(() => {
    return form.numberSongs * PRICE_PER_SONG;
  }, [form.numberSongs]);

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(SONGWRITING_DRAFT_KEY);

    if (!savedDraft) return;

    try {
      const parsed = JSON.parse(savedDraft) as FormState;
      setForm(parsed);
    } catch {
      sessionStorage.removeItem(SONGWRITING_DRAFT_KEY);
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
      return t("validation.fullname");
    }

    if (!form.email.trim()) {
      return t("validation.email");
    }

    if (!form.phone.trim()) {
      return t("validation.phone");
    }

    if (!form.numberSongs || form.numberSongs < 1) {
      return t("validation.numberSongs");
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
      sessionStorage.setItem(SONGWRITING_DRAFT_KEY, JSON.stringify(form));

      showToast(t("toast.signInToBook"));

      router.push("/login?redirect=/services/songwriting");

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
      showToast(t("toast.signInAgain"));

      router.push("/login?redirect=/services/songwriting");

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

      showToast(response.data.message || t("toast.paymentInitiated"));

      if (response.data.payment_url) {
        sessionStorage.removeItem(SONGWRITING_DRAFT_KEY);

        window.location.href = response.data.payment_url;

        return;
      }

      showToast(t("toast.noPaymentLink"));
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t("toast.submitFailed");

      showToast(message);
    } finally {
      setProcessingMethod(null);
    }
  };

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <Link
          href="/services"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToServices")}
        </Link>
        <section className="grid gap-8 rounded-3xl border border-border bg-card/70 p-5 md:p-7 lg:grid-cols-[320px_1fr] lg:items-center">
          <div className="relative aspect-[1.2/1] overflow-hidden rounded-2xl bg-muted">
            <Image
              src="/essentials/service-songwriting.png"
              alt={t("hero.imageAlt")}
              fill
              priority
              className="object-cover"
              sizes="320px"
            />
          </div>

          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("hero.eyebrow")}
            </p>

            <h1 className="font-heading text-3xl font-semibold text-foreground md:text-4xl">
              {t("hero.title")}
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">
              {t("hero.description")}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {features.map((item) => (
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
            {t("booking.title")}
          </h2>

          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            {t("booking.description")}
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
                  {t("form.fullname")}
                </label>

                <input
                  value={form.fullname}
                  onChange={(e) => updateForm("fullname", e.target.value)}
                  placeholder={t("form.fullnamePlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.email")}
                </label>

                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => updateForm("email", e.target.value)}
                  placeholder={t("form.emailPlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.phone")}
                </label>

                <input
                  value={form.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                  placeholder={t("form.phonePlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.numberSongs")}
                </label>

                <input
                  type="number"
                  min={1}
                  value={form.numberSongs}
                  onChange={(e) =>
                    updateForm(
                      "numberSongs",
                      Math.max(1, Number(e.target.value))
                    )
                  }
                  placeholder={t("form.numberSongsPlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              {t("form.submit")}
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-border bg-card/80 p-5 md:p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                {t("summary.title")}
              </h2>

              <PenLine className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.service")}
                </span>

                <span className="font-medium text-foreground">
                  {t("hero.title")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.pricePerSong")}
                </span>

                <span className="font-medium text-foreground">
                  {formatUSD(PRICE_PER_SONG)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.numberSongs")}
                </span>

                <span className="font-medium text-foreground">
                  {form.numberSongs}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4 text-lg">
                <span className="font-semibold text-foreground">
                  {t("summary.total")}
                </span>

                <span className="font-semibold text-primary">
                  {formatUSD(amount)}
                </span>
              </div>
            </div>

            {!checkoutStarted ? (
              <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/10 p-4 text-xs leading-6 text-muted-foreground">
                {t("summary.checkoutHint")}
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("stripe")}
                  className="hidden group flex w-full items-center justify-center rounded-xl border border-[#635BFF]/25 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#635BFF]/45 hover:shadow-[0_0_25px_rgba(99,91,255,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:border-[#635BFF]/35 dark:bg-white dark:shadow-[0_0_20px_rgba(99,91,255,0.10)] dark:hover:border-[#635BFF]/60 dark:hover:shadow-[0_0_28px_rgba(99,91,255,0.18)]"
                >
                  {processingMethod === "stripe" ? (
                    <span className="font-semibold text-muted-foreground">
                      {t("payments.preparingStripe")}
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
                  className="group flex w-full items-center justify-center rounded-xl border border-[#00C3F7]/25 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#00C3F7]/45 hover:shadow-[0_0_25px_rgba(0,195,247,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:border-[#00C3F7]/35 dark:bg-white dark:shadow-[0_0_20px_rgba(0,195,247,0.10)] dark:hover:border-[#00C3F7]/60 dark:hover:shadow-[0_0_28px_rgba(0,195,247,0.18)]"
                >
                  {processingMethod === "paystack" ? (
                    <span className="font-semibold text-muted-foreground">
                      {t("payments.connectingPaystack")}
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
                  {t("payments.paystackNote")}
                </p>

                <button
                  type="button"
                  disabled={processingMethod !== null}
                  onClick={() => handlePayment("paypal")}
                  className="group flex w-full items-center justify-center rounded-xl bg-[#ffc439] px-4 py-4 shadow-inner shadow-black/5 transition-all duration-300 hover:shadow-[0_0_22px_rgba(255,196,57,0.35)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70"
                >
                  {processingMethod === "paypal" ? (
                    <span className="font-semibold text-[#003087]">
                      {t("payments.connectingPaypal")}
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
                  className="hidden flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                >
                  <Coins className="h-5 w-5" />

                  {processingMethod === "crypto"
                    ? t("payments.preparingCrypto")
                    : t("payments.payCrypto")}
                </button>

                <button
                  type="button"
                  onClick={() => setCheckoutStarted(false)}
                  className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {t("payments.editService")}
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
                {t("afterBooking.title")}
              </h2>

              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                {t("afterBooking.description")}
              </p>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}