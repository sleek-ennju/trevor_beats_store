"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  Coins,
  CreditCard,
  Share2,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@/lib/utils/utils";
import { useCartStore } from "@/store/cart-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useAuthStore } from "@/store/auth-store";
import {
  initiateCheckout,
  type PaymentMethod as BackendPaymentMethod,
} from "@/lib/api/checkout-api";
import { getUsdToNgnRate } from "@/lib/api/exchange-rate-api";

const FALLBACK_USD_TO_NGN = 1367.78;

type PaymentMethod = "card" | "paypal" | "crypto" | "paystack";

function formatUSD(value: number) {
  return `$${value.toFixed(2)}`;
}

function formatNGN(value: number) {
  return `₦${value.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getPaymentMethodLabel(method: PaymentMethod) {
  if (method === "card") return "card";
  if (method === "paypal") return "PayPal";
  if (method === "paystack") return "Paystack";
  return "crypto";
}


export default function CartContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const logout = useAuthStore((state) => state.logout);

  const items = useCartStore((state) => state.items);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const showToast = useCartToastStore((state) => state.showToast);

  const checkoutStarted = searchParams.get("checkout") === "true";
  const checkoutIsProtected = checkoutStarted && !isAuthenticated;

  const [usdToNgnRate, setUsdToNgnRate] = useState(FALLBACK_USD_TO_NGN);

  const [openBilling, setOpenBilling] = useState(false);
  const [processingMethod, setProcessingMethod] =
    useState<PaymentMethod | null>(null);
  const [completedMethod, setCompletedMethod] =
    useState<PaymentMethod | null>(null);
  const [itemToRemove, setItemToRemove] = useState<null | {
    id: string;
    licenseId: string;
  }>(null);

  const total = items.reduce((acc, item) => acc + item.price, 0);
  const localTotal = total * usdToNgnRate;
  
  const checkoutUsername = user?.username?.trim() || user?.email || "user";

  const shareCart = async () => {
    const cartUrl = `${window.location.origin}/cart`;

    const cartSummary = items
      .map(
        (item) =>
          `${item.title} - ${item.licenseName} (${formatUSD(item.price)})`
      )
      .join("\n");

    const shareText = `Trevor Beats Cart\n\n${cartSummary}\n\nTotal: ${formatUSD(
      total
    )} / ${formatNGN(localTotal)}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Trevor Beats Cart",
          text: shareText,
          url: cartUrl,
        });

        showToast("Cart shared");
        return;
      }

      await navigator.clipboard.writeText(`${shareText}\n\n${cartUrl}`);
      showToast("Cart summary copied");
    } catch {
      try {
        await navigator.clipboard.writeText(`${shareText}\n\n${cartUrl}`);
        showToast("Cart summary copied");
      } catch {
        showToast("Could not share cart");
      }
    }
  };

  const handlePaymentMethodClick = async (method: PaymentMethod) => {
    if (checkoutIsProtected || !token) {
      showToast("Please sign in to continue checkout");
      router.push("/login?redirect=/cart?checkout=true");
      return;
    }

    try {
      setProcessingMethod(method);

      const backendMethod: BackendPaymentMethod =
        method === "card" ? "stripe" : method;

      const response = await initiateCheckout(
        {
          items: items.map((item) => ({
            beat_uuid: item.id,
            license_tier_uuid: item.licenseId,
            price: item.price,
          })),
          payment_method: backendMethod,
          currency: "USD",
        },
        token
      );

      const paymentUrl = response.data.payment_url;

      if (paymentUrl) {
        window.location.href = paymentUrl;
        return;
      }

      if (backendMethod === "crypto") {
        showToast("Crypto payment details received");
        setCompletedMethod(method);
        return;
      }

      showToast("Payment link was not returned");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not start checkout";

      showToast(message);
    } finally {
      setProcessingMethod(null);
    }
  };

  const handleRemoveConfirmed = () => {
    if (!itemToRemove) return;

    removeFromCart(itemToRemove.id, itemToRemove.licenseId);
    setItemToRemove(null);

    if (items.length <= 1) {
      setCompletedMethod(null);
      router.replace("/cart", { scroll: false });
    }
  };

  const proceedToCheckout = () => {
    if (!isAuthenticated) {
      showToast("Please sign in to continue checkout");
      router.push("/login?redirect=/cart?checkout=true");
      return;
    }

    router.replace("/cart?checkout=true", { scroll: false });
  };

  const handleLoginForCheckout = () => {
    showToast("Please sign in to continue checkout");
    router.push("/login?redirect=/cart?checkout=true");
  };

  const handleLogoutDuringCheckout = async () => {
    await logout();
    setCompletedMethod(null);
    showToast("Logged out");
    router.push("/login?redirect=/cart?checkout=true");
  };

  useEffect(() => {
    let isMounted = true;

    const fetchRate = async () => {
      try {
        const rate = await getUsdToNgnRate();

        if (!isMounted) return;

        setUsdToNgnRate(rate);
      } catch {
        if (!isMounted) return;

        setUsdToNgnRate(FALLBACK_USD_TO_NGN);
      }
    };

    fetchRate();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 pb-44 md:px-6 lg:py-14">
      <h1 className="mb-8 font-heading text-3xl font-semibold text-foreground">
        Cart
      </h1>

      {items.length === 0 ? (
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card/80 px-6 py-20 text-center md:px-10 md:py-24">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,197,94,0.10),transparent_45%)]" />
          <div className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

          <div className="relative mx-auto flex max-w-xl flex-col items-center">
            <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_rgba(34,197,94,0.14)]">
              <ShoppingCart className="h-7 w-7" />
            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Cart is empty
            </p>

            <h2 className="font-heading text-2xl font-semibold text-foreground md:text-3xl">
              No licenses selected yet
            </h2>

            <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground md:text-base">
              Browse Trevor Beats, preview your favorite sounds, and select the
              license that fits your next release.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/beats"
                className="inline-flex items-center justify-center rounded-xl bg-primary px-6 py-3 font-semibold text-white transition-all duration-200 hover:bg-primary-hover active:scale-95"
              >
                Browse Beats
              </Link>

              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl border border-border bg-card px-6 py-3 font-semibold text-foreground transition-all duration-200 hover:bg-muted active:scale-95"
              >
                Back Home
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <section className="space-y-7">
            <div className="overflow-hidden rounded-xl bg-card">
              <button
                type="button"
                onClick={() => setOpenBilling((prev) => !prev)}
                className="flex w-full items-center justify-between px-5 py-4 text-left"
              >
                <span className="text-lg font-semibold text-foreground">
                  Billing and licensing information
                </span>

                <ChevronDown
                  className={cn(
                    "h-5 w-5 text-foreground transition-transform duration-200",
                    openBilling && "rotate-180"
                  )}
                />
              </button>

              {openBilling && (
                <div className="border-t border-border px-5 py-4 text-sm leading-6 text-muted-foreground">
                  Your selected license determines the usage rights, file access,
                  and distribution terms for each beat.
                </div>
              )}
            </div>

            <div className="space-y-0">
              <AnimatePresence initial={false}>
                {items.map((item, index) => (
                  <motion.article
                    key={`${item.id}-${item.licenseId}`}
                    layout
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{
                      opacity: 0,
                      x: -24,
                      scale: 0.96,
                      filter: "blur(4px)",
                    }}
                    transition={{
                      duration: 0.24,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "flex gap-4 py-7",
                      index !== items.length - 1 && "border-b border-border"
                    )}
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg md:h-24 md:w-24">
                      <Image
                        src={item.artworkSrc}
                        alt={`${item.title} artwork`}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-semibold text-foreground md:text-lg">
                        {item.title}
                      </h2>

                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.producer}
                      </p>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
                        {item.licenseName}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-end justify-between gap-4">
                      <p className="text-lg font-semibold text-foreground">
                        {formatUSD(item.price)}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          setItemToRemove({
                            id: item.id,
                            licenseId: item.licenseId,
                          })
                        }
                        aria-label={`Remove ${item.title} from cart`}
                        className="text-muted-foreground transition-colors hover:text-red-500"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          </section>

          <aside className="h-fit rounded-xl bg-card p-6 lg:sticky lg:top-28">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold text-foreground">
                Cart Summary
              </h2>

              <button
                type="button"
                onClick={shareCart}
                className="inline-flex items-center gap-2 rounded-xl bg-muted px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted/80"
              >
                <Share2 className="h-5 w-5" />
                Share cart
              </button>
            </div>

            <div className="mt-8 space-y-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-muted-foreground">Items Total</p>
                </div>

                <div className="text-right">
                  <p className="font-semibold text-foreground">
                    {formatUSD(total)}
                  </p>

                  <p className="mt-3 text-sm text-muted-foreground">
                    {formatNGN(localTotal)}
                  </p>
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xl font-semibold text-foreground">
                    Subtotal({items.length}{" "}
                    {items.length === 1 ? "item" : "items"})
                  </p>

                  <p className="mt-5 text-muted-foreground">
                    Local equivalent
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xl font-semibold text-foreground">
                    {formatUSD(total)}
                  </p>

                  <p className="mt-5 text-sm text-muted-foreground">
                    {formatNGN(localTotal)}
                  </p>
                </div>
              </div>

              {checkoutStarted ? (
                checkoutIsProtected ? (
                  <>
                    <div className="rounded-2xl border border-border bg-background/70 px-5 py-8 text-center">
                      <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary">
                        <CreditCard className="h-6 w-6" />
                      </div>

                      <h3 className="text-xl font-semibold text-foreground">
                        Sign in to continue checkout
                      </h3>

                      <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                        Your cart is ready. Please sign in or create an account
                        to continue to payment.
                      </p>

                      <button
                        type="button"
                        onClick={handleLoginForCheckout}
                        className="mt-6 w-full rounded-xl bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-hover"
                      >
                        Sign in to checkout
                      </button>

                      <p className="mt-4 text-sm text-muted-foreground">
                        Don&apos;t have an account?{" "}
                        <Link
                          href="/signup"
                          className="font-medium text-primary underline-offset-4 hover:underline"
                        >
                          Sign up
                        </Link>
                      </p>
                    </div>

                    <p className="text-center text-sm leading-6 text-muted-foreground">
                      By continuing, you agree to our{" "}
                      <Link href="/terms" className="font-medium text-primary">
                        terms of services
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="font-medium text-primary"
                      >
                        privacy policy.
                      </Link>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-center text-sm text-muted-foreground">
                      You are checking out as{" "}
                      <span className="font-medium text-foreground">
                        @{checkoutUsername}
                      </span>
                      , not you?{" "}
                      <button
                        type="button"
                        onClick={handleLogoutDuringCheckout}
                        className="font-medium text-primary underline-offset-4 hover:underline"
                      >
                        Logout
                      </button>
                    </p>

                    {completedMethod ? (
                      <div className="rounded-2xl border border-primary/30 bg-primary/10 px-5 py-8 text-center">
                        <div className="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-[0_0_24px_rgba(34,197,94,0.25)]">
                          <CheckCircle2 className="h-7 w-7" />
                        </div>

                        <h3 className="text-xl font-semibold text-foreground">
                          Payment setup complete
                        </h3>

                        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
                          Your {getPaymentMethodLabel(completedMethod)} checkout
                          flow is ready. Real payment processing will be
                          connected when the backend and payment provider are
                          integrated.
                        </p>

                        <button
                          type="button"
                          onClick={() => setCompletedMethod(null)}
                          className="mt-6 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                        >
                          Choose another method
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <button
                          type="button"
                          disabled={processingMethod !== null}
                          onClick={() => handlePaymentMethodClick("card")}
                          className="group flex w-full items-center justify-center rounded-xl border border-[#635BFF]/15 bg-white px-4 py-4 shadow-sm transition-all duration-300 hover:border-[#635BFF]/35 hover:shadow-[0_0_25px_rgba(99,91,255,0.12)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-70 dark:bg-[#0F1115]"
                        >
                          {processingMethod === "card" ? (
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
                       

                        <div className="space-y-2">
                          <button
                            type="button"
                            disabled={processingMethod !== null}
                            onClick={() => handlePaymentMethodClick("paystack")}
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

                          <p className="px-2 text-center text-[11px] leading-5 text-muted-foreground">
                            Recommended for Naira payments, Nigerian cards, transfers, and local checkout.
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={processingMethod !== null}
                          onClick={() => handlePaymentMethodClick("paypal")}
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
                          onClick={() => handlePaymentMethodClick("crypto")}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-4 font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
                        >
                          <Coins className="h-5 w-5" />
                          {processingMethod === "crypto"
                            ? "Preparing crypto checkout..."
                            : "Pay with Crypto"}
                        </button>
                      </div>
                    )}

                    <p className="text-center text-sm leading-6 text-muted-foreground">
                      By placing your order, you agree to our{" "}
                      <Link href="/terms" className="font-medium text-primary">
                        terms of services
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/privacy"
                        className="font-medium text-primary"
                      >
                        privacy policy.
                      </Link>
                    </p>
                  </>
                )
              ) : (
                <>
                  <p className="text-center text-muted-foreground">
                    Continue to{" "}
                    <Link href="/login" className="font-medium text-primary">
                      sign in
                    </Link>{" "}
                    or{" "}
                    <Link href="/signup" className="font-medium text-primary">
                      sign up
                    </Link>
                  </p>

                  <button
                    type="button"
                    onClick={proceedToCheckout}
                    className="w-full rounded-xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
                  >
                    Proceed to Checkout
                  </button>

                  <p className="text-center text-sm leading-6 text-muted-foreground">
                    By clicking the “Proceed to Checkout” button, you are
                    agreeing to our{" "}
                    <Link href="/terms" className="font-medium text-primary">
                      terms of services
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="font-medium text-primary">
                      privacy policy.
                    </Link>
                  </p>
                </>
              )}
            </div>
          </aside>
        </div>
      )}

      {itemToRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-card px-6 py-10 text-center">
            <div className="text-6xl font-semibold text-red-500">?</div>

            <p className="mx-auto mt-8 max-w-md text-lg leading-8 text-foreground">
              Are you sure you want to remove this item from your cart?
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => setItemToRemove(null)}
                className="w-full rounded-xl border border-border bg-card px-6 py-4 font-semibold text-foreground transition-colors hover:bg-muted sm:max-w-xs"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRemoveConfirmed}
                className="w-full rounded-xl bg-red-600 px-6 py-4 font-semibold text-white transition-colors hover:bg-red-700 sm:max-w-xs"
              >
                Remove item
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}