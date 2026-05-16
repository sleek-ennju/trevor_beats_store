"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import Image from "next/image";
import { Coins, Headphones, Mic2, Music2, PenLine } from "lucide-react";

import {
  getStudioAvailability,
  getStudioUnavailableDates,
  submitBooking,
  type BookingPaymentMethod,
  type StudioAvailableSlot,
} from "@/lib/api/bookings-api";
import { Container } from "@/components/ui/container";
import { useCartToastStore } from "@/store/cart-toast-store";

const HOURLY_RATE = 30;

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

function getDurationLabel(hours: number) {
  return `${hours} hour${hours === 1 ? "" : "s"}`;
}

export function StudioBookingContent() {
    const showToast = useCartToastStore((state) => state.showToast);
    const router = useRouter();
    const token = useAuthStore((state) => state.token);
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

    const [hourlyRate, setHourlyRate] = useState(HOURLY_RATE);
    const [unavailableDates, setUnavailableDates] = useState<string[]>([]);
    const [availableSlots, setAvailableSlots] = useState<StudioAvailableSlot[]>([]);
    const [loadingDates, setLoadingDates] = useState(false);
    const [loadingSlots, setLoadingSlots] = useState(false);

    

    const [form, setForm] = useState<FormState>(initialForm);
    const [checkoutStarted, setCheckoutStarted] = useState(false);
    const [processingMethod, setProcessingMethod] = useState<BookingPaymentMethod | null>(null);

    useEffect(() => {
        const savedDraft = sessionStorage.getItem("BOOKING_DRAFT_KEY");

        if (!savedDraft) return;

        try {
            const parsed = JSON.parse(savedDraft) as FormState;
            setForm(parsed);
        } catch {
            sessionStorage.removeItem("BOOKING_DRAFT_KEY");
        }
    }, []);

    const amount = useMemo(() => {
      return form.durationHours * hourlyRate;
    }, [form.durationHours, hourlyRate]);

    // Fetch unavailable dates
    useEffect(() => {
      const timeoutId = window.setTimeout(async () => {
        try {
          setLoadingDates(true);

          const response = await getStudioUnavailableDates();

          setUnavailableDates(response.data.data.dates || []);
        } catch {
          showToast("Could not load unavailable dates");
        } finally {
          setLoadingDates(false);
        }
      }, 0);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }, [showToast]);

    // Fetch slots when date changes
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
          showToast("Could not load available time slots");
        } finally {
          setLoadingSlots(false);
        }
      }, 0);

      return () => {
        window.clearTimeout(timeoutId);
      };
    }, [form.selectedDate, form.selectedTime, showToast]);

    const updateForm = <K extends keyof FormState>(
        key: K,
        value: FormState[K]
    ) => {
        setForm((prev) => ({
        ...prev,
        [key]: value,
        }));
    };

    const validateForm = () => {
        if (!form.fullname.trim()) return "Please enter your full name";
        if (!form.email.trim()) return "Please enter your email";
        if (!form.phone.trim()) return "Please enter your phone number";
        if (!form.selectedDate) return "Please select a booking date";
        if (!form.selectedTime) return "Please select a booking time";

        return "";
    };

    const handleProceed = () => {
        const error = validateForm();

        if (error) {
            showToast(error);
            return;
        }

       if (!isAuthenticated) {
            // save form draft
            sessionStorage.setItem("BOOKING_DRAFT_KEY", JSON.stringify(form));

            showToast("Please sign in to book a session");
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
            showToast("Please sign in again to continue");
            router.push("/login?redirect=/services/studio-booking");
            return;
        }

        const response = await submitBooking(
            {
                fullname: form.fullname.trim(),
                email: form.email.trim(),
                phone: form.phone.trim(),
                duration: getDurationLabel(form.durationHours),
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

        showToast(response.data.message || "Payment initiated successfully");

        if (response.data.payment_url) {
            window.location.href = response.data.payment_url;
            return;
        }

        showToast("Payment link was not returned");
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Could not submit booking";
            showToast(message);
        } finally {
            setProcessingMethod(null);
            sessionStorage.removeItem("BOOKING_DRAFT_KEY");
        }
    };

    

  return (
    <main>
      <Container size="wide" className="py-10 pb-28">
        <section className="relative overflow-hidden rounded-3xl p-6 md:p-8">
          <div className="absolute inset-0">
            <Image
              src="/essentials/studio-booking-hero.jpg"
              alt="Trevor Beats recording studio"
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
              Studio Booking
            </p>

            <h1 className="font-heading text-3xl font-semibold text-white md:text-4xl">
              Book a Studio Session
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-6 text-white/82 md:text-base">
              Record your music in a professional environment with high-quality
              equipment and expert support.
            </p>
          </div>
        </section>

        <section className="mt-12 text-center">
          <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
            Why Book Our Studio
          </h2>

          <p className="mx-auto mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Record your vocals in a professional space built for clarity,
            creativity, and premium sound.
          </p>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Professional Equipment",
                text: "Industry-standard recording tools and clean vocal chains.",
                icon: Mic2,
              },
              {
                title: "Creative Environment",
                text: "A comfortable studio atmosphere built for creativity.",
                icon: Music2,
              },
              {
                title: "Expert Guidance",
                text: "Get support shaping your sound and performance.",
                icon: Headphones,
              },
            ].map((item) => (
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
              Book Your Session
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Choose your preferred date, time, and session duration.
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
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
                  Phone Number
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => updateForm("phone", e.target.value)}
                  placeholder="Enter phone number"
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Session Type
                </label>
                <select
                  value={form.sessionType}
                  onChange={(e) => updateForm("sessionType", e.target.value)}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                >
                  <option>Recording</option>
                  <option>Vocal Recording</option>
                  <option>Podcast Recording</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Select Date
                </label>
                <input
                  type="date"
                  value={form.selectedDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    const nextDate = e.target.value;

                    if (unavailableDates.includes(nextDate)) {
                      showToast("This date is unavailable. Please choose another date.");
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
                    Checking unavailable dates...
                  </p>
                ) : Array.isArray(unavailableDates) && unavailableDates.includes(form.selectedDate) ? (
                  <p className="mt-2 text-xs text-red-500">
                    This date is unavailable.
                  </p>
                ) : null}
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Select Time
                </label>
                <select
                  value={form.selectedTime}
                  disabled={!form.selectedDate || loadingSlots || availableSlots.length === 0}
                  onChange={(e) => {
                    updateForm("selectedTime", e.target.value);
                    setCheckoutStarted(false);
                  }}
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <option value="">
                    {!form.selectedDate
                      ? "Select date first"
                      : loadingSlots
                        ? "Loading available times..."
                        : availableSlots.length === 0
                          ? "No available slots"
                          : "Select time"}
                  </option>

                  {availableSlots.map((slot) => (
                    <option key={`${slot.start_time}-${slot.end_time}`} value={slot.start_time}>
                      {slot.start_time} - {slot.end_time}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  Duration
                </label>
                <select
                  value={form.durationHours}
                  onChange={(e) =>
                    updateForm("durationHours", Number(e.target.value))
                  }
                  className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
                >
                  <option value={1}>1 hour</option>
                  <option value={2}>2 hours</option>
                  <option value={3}>3 hours</option>
                  <option value={4}>4 hours</option>
                  <option value={5}>5 hours</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="text-sm font-medium text-muted-foreground">
                Additional Notes
              </label>

              <textarea
                value={form.notes}
                onChange={(e) => updateForm("notes", e.target.value)}
                placeholder="Leave a message..."
                rows={5}
                className="mt-2 w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-sm outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-xl bg-primary px-5 py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Book Session
            </button>
          </form>

          <aside className="h-fit rounded-3xl border border-border bg-card/80 p-5 md:p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Session Summary
              </h2>

              <PenLine className="h-5 w-5 text-primary" />
            </div>

            <div className="mt-6 space-y-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Session Type</span>
                <span className="font-medium text-foreground">
                  {form.sessionType}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium text-foreground">
                  {form.selectedDate || "Not selected"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Time</span>
                <span className="font-medium text-foreground">
                  {form.selectedTime || "Not selected"}
                </span>
              </div>

              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Duration</span>
                <span className="font-medium text-foreground">
                  {getDurationLabel(form.durationHours)}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-border pt-4">
                <span className="text-muted-foreground">Hourly Rate</span>
                <span className="font-medium text-foreground">
                  {formatUSD(hourlyRate)}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-lg">
                <span className="font-semibold text-foreground">
                  Estimated Cost
                </span>
                <span className="font-semibold text-primary">
                  {formatUSD(amount)}
                </span>
              </div>
            </div>

            {!checkoutStarted ? (
              <p className="mt-6 rounded-2xl border border-primary/20 bg-primary/10 p-4 text-xs leading-6 text-muted-foreground">
                A checkout step will appear here after you complete the booking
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
                  Recommended for Naira payments, Nigerian cards, transfers, and local checkout.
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
                  Edit booking details
                </button>
              </div>
            )}
          </aside>
        </section>
      </Container>
    </main>
  );
}