"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { requestPasswordReset } from "@/lib/api/password-api";
import { useCartToastStore } from "@/store/cart-toast-store";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const showToast = useCartToastStore((state) => state.showToast);

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      showToast("Please enter your email address");
      return;
    }

    try {
      setLoading(true);

      const response = await requestPasswordReset(cleanEmail);

      showToast(response.data.message || "Password reset link sent");
      setSent(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not send reset link";

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        {sent ? (
          <>
            <h1 className="text-xl font-semibold text-foreground">
              Sent successfully!
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              We have emailed your password reset link. Kindly check your email
              and follow the steps to reset your password.
            </p>

            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-6 w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
            >
              Request new link
            </button>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="mt-3 w-full rounded-lg border border-border bg-background py-2 text-sm font-medium text-foreground"
            >
              Back to sign in
            </button>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-foreground">
              Reset password
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Enter your registered email address and we&apos;ll send you a link
              to reset your password.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">
                  Email
                </label>

                <input
                  type="email"
                  placeholder="Type your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
              >
                {loading ? "Sending reset link..." : "Send Reset Link"}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Remembered your password?{" "}
              <span
                className="cursor-pointer text-primary"
                onClick={() => router.push("/login")}
              >
                Sign in
              </span>
            </p>
          </>
        )}
      </div>
    </main>
  );
}