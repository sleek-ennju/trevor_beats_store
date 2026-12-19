"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "@/components/ui/smart-image";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { ArrowLeft, Coins, Headphones, Mic2, Music2, PenLine } from "lucide-react";

import {
  getStudioAvailability,
  getStudioUnavailableDates,
  submitBooking,
  type BookingPaymentMethod,
  type StudioAvailableSlot,
} from "@/lib/api/bookings-api";
import { Container } from "@/components/ui/container";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useAuthStore } from "@/store/auth-store";

const HOURLY_RATE = 30;
const BOOKING_DRAFT_KEY = "BOOKING_DRAFT_KEY";

type FormState = {
  fullname: string;
  email: string;
  phone: string;
  sessionType: string;
  selectedDate: string;
  selectedTime: string;
  durationHours: number;
  notes: string;
  backup: boolean;
};

const initialForm: FormState = {
  fullname: "",
  email: "",
  phone: "",
  sessionType: "Recording",
  selectedDate: "",
  selectedTime: "",
  durationHours: 1,
  notes: "",
  backup: false,
};

function formatUSD(value: number) {
  return `$${value.toFixed(2)}`;
}

export function StudioBookingContent() {
  const t = useTranslations("StudioBookingPage");

  const showToast = useCartToastStore((state) => state.showToast);
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const [hourlyRate, setHourlyRate] = useState(HOURLY_RATE);
  const [unavailableDates, setUnavailableDates] = useState<string[]>([]);
  const [availableSlots, setAvailableSlots] = useState<StudioAvailableSlot[]>(
    []
  );
  const [loadingDates, setLoadingDates] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [form, setForm] = useState<FormState>(initialForm);
  const [checkoutStarted, setCheckoutStarted] = useState(false);
  const [processingMethod, setProcessingMethod] =
    useState<BookingPaymentMethod | null>(null);

  const benefits = [
    {
      title: t("why.equipmentTitle"),
      text: t("why.equipmentText"),
      icon: Mic2,
    },
    {
      title: t("why.environmentTitle"),
      text: t("why.environmentText"),
      icon: Music2,
    },
    {
      title: t("why.guidanceTitle"),
      text: t("why.guidanceText"),
      icon: Headphones,
    },
  ];

  useEffect(() => {
    const savedDraft = sessionStorage.getItem(BOOKING_DRAFT_KEY);

    if (!savedDraft) return;

    try {
      const parsed = JSON.parse(savedDraft) as FormState;
      setForm(parsed);
    } catch {
      sessionStorage.removeItem(BOOKING_DRAFT_KEY);
    }
  }, []);

  const amount = useMemo(() => {
    return form.durationHours * hourlyRate;
  }, [form.durationHours, hourlyRate]);

  useEffect(() => {
    const timeoutId = window.setTimeout(async () => {
      try {
        setLoadingDates(true);

        const response = await getStudioUnavailableDates();

        setUnavailableDates(response.data.data.dates || []);
      } catch {
        showToast(t("toast.unavailableDatesFailed"));
      } finally {
        setLoadingDates(false);
      }
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [showToast, t]);

  useEffect(() => {
    if (!form.selectedDate) {
      setAvailableSlots([]);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      try {
        setLoadingSlots(true);

        const response = await getStudioAvailability(form.selectedDate);
        const availability = response.data.data;

        setHourlyRate(availability.hourly_rate);
        setAvailableSlots(availability.available_slots || []);

        if (
          form.selectedTime &&
          !availability.available_slots.some(
            (slot: StudioAvailableSlot) => slot.start_time === form.selectedTime
          )
        ) {
          updateForm("selectedTime", "");
        }
      } catch {
        setAvailableSlots([]);
        showToast(t("toast.availableSlotsFailed"));
      } finally {
        setLoadingSlots(false);
      }
    }, 0);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [form.selectedDate, form.selectedTime, showToast, t]);

  const updateForm = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const getDurationLabel = (hours: number) => {
    return t("durationLabel", { count: hours });
  };

  const getSessionTypeLabel = (sessionType: string) => {
    switch (sessionType) {
      case "Vocal Recording":
        return t("sessionTypes.vocalRecording");
      case "Podcast Recording":
        return t("sessionTypes.podcastRecording");
      case "Recording":
      default:
        return t("sessionTypes.recording");
    }
  };

  const validateForm = () => {
    if (!form.fullname.trim()) return t("validation.fullname");
    if (!form.email.trim()) return t("validation.email");
    if (!form.phone.trim()) return t("validation.phone");
    if (!form.selectedDate) return t("validation.date");
    if (!form.selectedTime) return t("validation.time");

    return "";
  };

  const handleProceed = () => {
    const error = validateForm();

    if (error) {
      showToast(error);
      return;
    }

    if (!isAuthenticated) {
      sessionStorage.setItem(BOOKING_DRAFT_KEY, JSON.stringify(form));

      showToast(t("toast.signInToBook"));
      router.push("/login?redirect=/services/studio-booking");
      return;
    }

    setCheckoutStarted(true);
  };

  const handlePayment = async (paymentMethod: BookingPaymentMethod) => {
    const error = validateForm();

    if (error) {
      showToast(error);
      setCheckoutStarted(false);
      return;
    }

    try {
      setProcessingMethod(paymentMethod);

      if (!token) {
        showToast(t("toast.signInAgain"));
        router.push("/login?redirect=/services/studio-booking");
        return;
      }

      const response = await submitBooking(
        {
          fullname: form.fullname.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          duration: form.durationHours,
          session_type: form.sessionType,
          selected_date: form.selectedDate,
          selected_time: form.selectedTime,
          currency: "USD",
          amount,
          notes: form.notes.trim(),
          service_type: "bookings",
          backup: form.backup,
          payment_method: paymentMethod,
        },
        token
      );

      showToast(response.data.message || t("toast.paymentInitiated"));

      if (response.data.payment_url) {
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
      sessionStorage.removeItem(BOOKING_DRAFT_KEY);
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
        <section className="relative overflow-hidden rounded-3xl p-6 md:p-8">
          <div className="absolute inset-0">
            <Image
              src="/essentials/studio-booking-hero.jpg"
              alt={t("hero.imageAlt")}
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </div>

          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,166,84,0.42)_0%,rgba(10,10,10,0.74)_44%,rgba(10,10,10,0.35)_100%)]" />

          <div className="relative z-10 max-w-2xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {t("hero.eyebrow")}
            </p>

            <h1 className="font-heading text-3xl font-semibold text-white md:text-4xl">
              {t("hero.title")}
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-white/82 md:text-base">
              {t("hero.description")}
            </p>
          </div>
        </section>

        <section className="mt-12 text-center">
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            {t("why.title")}
          </h2>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {t("why.description")}
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {benefits.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-border bg-card/80 p-5 text-left"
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
          </div>
        </section>

        <section className="mt-14 grid gap-8 lg:grid-cols-[1fr_420px]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleProceed();
            }}
            className="rounded-3xl border border-border bg-card/80 p-5 md:p-6"
          >
            <h2 className="font-heading text-2xl font-semibold text-foreground">
              {t("form.title")}
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              {t("form.description")}
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.fullname")}
                </label>
                <input
                  value={form.fullname}
                  onChange={(event) =>
                    updateForm("fullname", event.target.value)
                  }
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
                  onChange={(event) => updateForm("email", event.target.value)}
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
                  onChange={(event) => updateForm("phone", event.target.value)}
                  placeholder={t("form.phonePlaceholder")}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.sessionType")}
                </label>
                <select
                  value={form.sessionType}
                  onChange={(event) =>
                    updateForm("sessionType", event.target.value)
                  }
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value="Recording">{t("sessionTypes.recording")}</option>
                  <option value="Vocal Recording">
                    {t("sessionTypes.vocalRecording")}
                  </option>
                  <option value="Podcast Recording">
                    {t("sessionTypes.podcastRecording")}
                  </option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.date")}
                </label>
                <input
                  type="date"
                  value={form.selectedDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(event) => {
                    const nextDate = event.target.value;

                    if (unavailableDates.includes(nextDate)) {
                      showToast(t("toast.dateUnavailable"));
                      updateForm("selectedDate", "");
                      updateForm("selectedTime", "");
                      return;
                    }

                    updateForm("selectedDate", nextDate);
                    updateForm("selectedTime", "");
                    setCheckoutStarted(false);
                  }}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />

                {loadingDates ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {t("form.checkingDates")}
                  </p>
                ) : Array.isArray(unavailableDates) &&
                  unavailableDates.includes(form.selectedDate) ? (
                  <p className="mt-2 text-xs text-red-500">
                    {t("form.dateUnavailable")}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.time")}
                </label>
                <select
                  value={form.selectedTime}
                  disabled={
                    !form.selectedDate ||
                    loadingSlots ||
                    availableSlots.length === 0
                  }
                  onChange={(event) => {
                    updateForm("selectedTime", event.target.value);
                    setCheckoutStarted(false);
                  }}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <option value="">
                    {!form.selectedDate
                      ? t("form.selectDateFirst")
                      : loadingSlots
                        ? t("form.loadingTimes")
                        : availableSlots.length === 0
                          ? t("form.noSlots")
                          : t("form.selectTime")}
                  </option>

                  {availableSlots.map((slot) => (
                    <option
                      key={`${slot.start_time}-${slot.end_time}`}
                      value={slot.start_time}
                    >
                      {slot.start_time} - {slot.end_time}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t("form.duration")}
                </label>
                <select
                  value={form.durationHours}
                  onChange={(event) =>
                    updateForm("durationHours", Number(event.target.value))
                  }
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                >
                  {[1, 2, 3, 4, 5].map((hour) => (
                    <option key={hour} value={hour}>
                      {getDurationLabel(hour)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-muted-foreground">
                {t("form.notes")}
              </label>

              <textarea
                value={form.notes}
                onChange={(event) => updateForm("notes", event.target.value)}
                placeholder={t("form.notesPlaceholder")}
                rows={5}
                className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
              />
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
                  {t("summary.sessionType")}
                </span>
                <span className="font-medium text-foreground">
                  {getSessionTypeLabel(form.sessionType)}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.date")}
                </span>
                <span className="font-medium text-foreground">
                  {form.selectedDate || t("summary.notSelected")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.time")}
                </span>
                <span className="font-medium text-foreground">
                  {form.selectedTime || t("summary.notSelected")}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {t("summary.duration")}
                </span>
                <span className="font-medium text-foreground">
                  {getDurationLabel(form.durationHours)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4">
                <span className="text-muted-foreground">
                  {t("summary.hourlyRate")}
                </span>
                <span className="font-medium text-foreground">
                  {formatUSD(hourlyRate)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-lg">
                <span className="font-semibold text-foreground">
                  {t("summary.estimatedCost")}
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
                      src="/essentials/stripe-4.svg"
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
                  {t("payments.editBooking")}
                </button>
              </div>
            )}
          </aside>
        </section>
      </Container>
    </main>
  );
}