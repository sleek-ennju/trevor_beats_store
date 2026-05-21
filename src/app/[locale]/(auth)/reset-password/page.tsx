"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";

import { completePasswordReset } from "@/lib/api/password-api";
import { useCartToastStore } from "@/store/cart-toast-store";

export default function ResetPasswordPage() {
  const t = useTranslations("ResetPasswordPage");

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

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!token) {
      showToast(t("toast.missingToken"));
      return;
    }

    if (!password || !confirmPassword) {
      showToast(t("toast.fillAllFields"));
      return;
    }

    if (password !== confirmPassword) {
      showToast(t("toast.passwordMismatch"));
      return;
    }

    try {
      setLoading(true);

      const response = await completePasswordReset({
        token,
        password,
        confirmPassword,
      });

      showToast(
        response.data.message || t("toast.resetSuccessful")
      );

      setCompleted(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : t("toast.resetFailed");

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
              {t("successTitle")}
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("successDescription")}
            </p>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="mt-6 w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
            >
              {t("backToSignin")}
            </button>
          </>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-foreground">
              {t("title")}
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("description")}
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">
                  {t("newPassword")}
                </label>

                <div className="relative mt-2">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder={t("newPasswordPlaceholder")}
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm outline-none focus:border-primary"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((prev) => !prev)
                    }
                    aria-label={
                      showPassword
                        ? t("hidePassword")
                        : t("showPassword")
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm text-muted-foreground">
                  {t("confirmPassword")}
                </label>

                <div className="relative mt-2">
                  <input
                    type={
                      showConfirmPassword ? "text" : "password"
                    }
                    placeholder={t(
                      "confirmPasswordPlaceholder"
                    )}
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm outline-none focus:border-primary"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword((prev) => !prev)
                    }
                    aria-label={
                      showConfirmPassword
                        ? t("hidePassword")
                        : t("showPassword")
                    }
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
                {loading
                  ? t("resettingPassword")
                  : t("resetPassword")}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted-foreground">
              {t("rememberedPassword")}{" "}
              <button
                type="button"
                className="cursor-pointer text-primary"
                onClick={() => router.push("/login")}
              >
                {t("signin")}
              </button>
            </p>
          </>
        )}
      </div>
    </main>
  );
}