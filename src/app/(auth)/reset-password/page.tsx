"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { completePasswordReset } from "@/lib/api/password-api";
import { useCartToastStore } from "@/store/cart-toast-store";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showToast = useCartToastStore((state) => state.showToast);

  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      showToast("Reset token is missing. Please request a new reset link");
      return;
    }

    if (!password || !confirmPassword) {
      showToast("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      showToast("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      const response = await completePasswordReset({
        token,
        password,
        confirmPassword,
      });

      showToast(response.data.message || "Password reset successful");
      setCompleted(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Could not reset password";

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        {completed ? (
          <>
            <h1 className="text-xl font-semibold text-foreground">
              Password reset successful
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Your password has been updated successfully. You can now sign in
              with your new password.
            </p>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="mt-6 w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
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
              Type in your new password to continue.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">
                  New Password
                </label>

                <div className="relative mt-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Type your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm outline-none focus:border-primary"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground">
                  Confirm Password
                </label>

                <div className="relative mt-2">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Type your password again"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm outline-none focus:border-primary"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
              >
                {loading ? "Resetting password..." : "Reset Password"}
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