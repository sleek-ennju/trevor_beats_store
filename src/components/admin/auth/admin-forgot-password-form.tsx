"use client";

import { useState } from "react";
import Image from "@/components/ui/smart-image";
import { ArrowLeft, Loader2, Mail } from "lucide-react";

import { useRouter } from "@/i18n/navigation";

import { requestAdminPasswordReset } from "@/lib/api/admin-password-api";

import { useCartToastStore } from "@/store/cart-toast-store";

export function AdminForgotPasswordForm() {
  const router = useRouter();

  const showToast = useCartToastStore((state) => state.showToast);

  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!email.trim()) {
      showToast("Please enter your admin email");
      return;
    }

    try {
      setLoading(true);

      const response = await requestAdminPasswordReset({
        adminEmail: email.trim(),
      });

      showToast(
        response.data.message || "Reset link sent successfully"
      );

      setEmail("");
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not send reset link";

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f8f6] px-5 py-10 dark:bg-[#050816]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(34,197,94,0.18),transparent_38%)]" />

      <div className="absolute left-[-10%] top-[-10%] h-[320px] w-[320px] rounded-full bg-primary/10 blur-3xl" />

      <div className="absolute bottom-[-10%] right-[-10%] h-[320px] w-[320px] rounded-full bg-emerald-500/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-[32px] border border-slate-200/90 dark:border-white/10 bg-white dark:bg-white/[0.04] p-7 backdrop-blur-2xl">
        <button
          type="button"
          onClick={() => router.push("/admin/login")}
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-600 dark:text-white/60 transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to login
        </button>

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
            Forgot Password
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-white/55">
            Enter your admin email address and we’ll send you a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="admin-email"
              className="text-sm font-medium text-slate-700 dark:text-white/70"
            >
              Admin Email
            </label>

            <div className="relative mt-2">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 dark:text-white/35" />

              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="h-14 w-full rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] pl-12 pr-4 text-sm text-slate-950 dark:text-white outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-white/30 focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-white transition-all hover:bg-primary-hover disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Sending reset link...
              </>
            ) : (
              "Send Reset Link"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
