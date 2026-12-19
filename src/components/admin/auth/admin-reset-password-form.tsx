"use client";

import { useState } from "react";

import Image from "@/components/ui/smart-image";

import { Eye, EyeOff, Loader2, Lock } from "lucide-react";

import { useSearchParams, useRouter } from "next/navigation";

import { changeAdminPassword } from "@/lib/api/admin-password-api";

import { useCartToastStore } from "@/store/cart-toast-store";

export function AdminResetPasswordForm() {
  const router = useRouter();

  const searchParams = useSearchParams();

  const token = searchParams.get("token") || "";

  const showToast = useCartToastStore((state) => state.showToast);

  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!password.trim()) {
      showToast("Please enter a new password");
      return;
    }

    if (!confirmPassword.trim()) {
      showToast("Please confirm your password");
      return;
    }

    if (password !== confirmPassword) {
      showToast("Passwords do not match");
      return;
    }

    if (!token) {
      showToast("Invalid or expired reset token");
      return;
    }

    try {
      setLoading(true);

      const response = await changeAdminPassword({
        temp_token: token,
        password,
        confirmPassword,
      });

      showToast(
        response.data.message || "Password updated successfully"
      );

      router.push("/admin/login");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not reset password";

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f8f6] px-5 py-10 dark:bg-[#050816]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.18),transparent_38%)]" />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[32px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.04] p-7 backdrop-blur-2xl">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="relative mb-5 h-16 w-16 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5">
            <Image
              src="/essentials/trevor-dove-loader.png"
              alt="Trevor Beats"
              fill
              className="object-contain p-3"
            />
          </div>

          <h1 className="font-heading text-3xl font-semibold text-slate-950 dark:text-white">
            Reset Password
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-white/55">
            Create a new secure password for your admin account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-white/70">
              New Password
            </label>

            <div className="relative mt-2">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-white/35" />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="h-14 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] pl-12 pr-14 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-white/45"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 dark:text-white/70">
              Confirm Password
            </label>

            <div className="relative mt-2">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-white/35" />

              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) =>
                  setConfirmPassword(e.target.value)
                }
                placeholder="Confirm password"
                className="h-14 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] pl-12 pr-14 text-sm text-slate-950 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword((prev) => !prev)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-white/45"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-white transition-all hover:bg-primary-hover disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Updating password...
              </>
            ) : (
              "Update Password"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
