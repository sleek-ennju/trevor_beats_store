"use client";

import { useState } from "react";
import Image from "@/components/ui/smart-image";
import { useSearchParams } from "next/navigation";
import { useRouter } from "@/i18n/navigation";
import { Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAdminAuthStore } from "@/store/admin-auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { isSafeAdminReturnPath } from "@/lib/auth/admin-session-recovery";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const login = useAdminAuthStore((state) => state.login);
  const showToast = useCartToastStore((state) => state.showToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const sessionExpired = searchParams.get("reason") === "session-expired";
  const requestedReturnPath = searchParams.get("redirect");
  const returnPath = isSafeAdminReturnPath(requestedReturnPath)
    ? requestedReturnPath
    : "/admin";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password.trim()) {
      showToast("Please enter your email/username and password");
      return;
    }

    try {
      setLoading(true);

      const message = await login({
        email: email.trim(),
        password,
      });

      showToast(message || "Admin login successful");
      router.replace(returnPath);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : "Admin login failed";
        showToast(message);
    } finally {
        setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f8f6] px-4 py-10 dark:bg-[#031009]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.26),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.18),transparent_38%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.04)_0%,transparent_32%,rgba(255,255,255,0.03)_70%,transparent_100%)]" />

      <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -right-24 bottom-20 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />

      <section className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-4xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5.5 shadow-2xl backdrop-blur-xl lg:grid-cols-[1fr_0.95fr]">
        <div className="hidden min-h-136 border-r border-slate-200/90 dark:border-white/10 p-8 lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-3 rounded-full border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 px-4 py-2 text-sm text-slate-700 dark:text-white/75">
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_18px_rgba(34,197,94,0.85)]" />
              Admin Control Room
            </div>

            <h1 className="mt-10 max-w-md font-heading text-5xl font-semibold leading-tight text-slate-950 dark:text-white">
              Manage the sound. Control the business.
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-950 dark:text-white/62">
              Access beats, bookings, service requests, orders, and promotion
              activity from one secure dashboard.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-primary">
              Trevor Beats Admin
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-white/65">
              Built for fast decisions, clean operations, and premium music
              business management.
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-md">
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="relative mb-4 h-16 w-36">
                <Image
                  src="/essentials/trevor_word_black.png"
                  alt="Trevor Beats"
                  fill
                  priority
                  sizes="144px"
                  className="object-contain dark:hidden"
                />
                <Image
                  src="/essentials/trevor_word_white.png"
                  alt=""
                  fill
                  priority
                  sizes="144px"
                  aria-hidden="true"
                  className="hidden object-contain dark:block"
                />
              </div>

              <h2 className="font-heading text-2xl font-semibold text-slate-950 dark:text-white">
                Admin Login
              </h2>

              <p className="mt-2 text-sm text-slate-600 dark:text-white/55">
                Login to continue to your dashboard.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {sessionExpired && (
                <div
                  role="status"
                  className="rounded-xl border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100"
                >
                  Your session expired. Sign in again to return to your previous
                  admin page and recover your draft.
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="text-sm font-medium text-slate-700 dark:text-white/70"
                >
                  Email address / Username
                </label>

                <div className="relative mt-2">
                  <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

                  <input
                    id="admin-email"
                    type="text"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="admin@example.com"
                    className={cn(
                      "h-12 w-full rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 pl-11 pr-4 text-sm text-slate-950 dark:text-white",
                      "outline-none transition-colors placeholder:text-slate-400 dark:placeholder:text-white/30",
                      "focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
                    )}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                    <label
                        htmlFor="admin-password"
                        className="text-sm font-medium text-slate-700 dark:text-white/70"
                    >
                        Password
                    </label>

                    <button
                        type="button"
                        onClick={() => router.push("/admin/forgot-password")}
                        className="text-xs font-medium text-primary underline-offset-4 transition-colors hover:text-primary-hover hover:underline"
                    >
                        Forgot password?
                    </button>
                </div>

                <div className="relative mt-2">
                  <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-white/35" />

                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Enter password"
                    className={cn(
                      "h-12 w-full rounded-xl border border-slate-200/90 dark:border-white/10 bg-slate-100/80 dark:bg-black/25 pl-11 pr-11 text-sm text-slate-950 dark:text-white",
                      "outline-none transition-colors placeholder:text-slate-400 dark:placeholder:text-white/30",
                      "focus:border-primary/60 focus:ring-2 focus:ring-primary/20"
                    )}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-white/45 transition-colors hover:text-slate-950 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "mt-2 h-12 w-full rounded-xl bg-primary font-semibold text-white",
                  "transition-all duration-200 hover:bg-primary-hover active:scale-[0.98]",
                  "disabled:pointer-events-none disabled:opacity-70"
                )}
              >
                {loading ? "Signing in..." : "Login"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-5 text-slate-500 dark:text-white/40">
              Restricted access. Only authorized Trevor Beats administrators can
              continue.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
