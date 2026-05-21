"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

import { requestPasswordReset } from "@/lib/api/password-api";
import { useCartToastStore } from "@/store/cart-toast-store";

export default function ForgotPasswordPage() {
  const t = useTranslations("ForgotPasswordPage");

  const router = useRouter();
  const showToast = useCartToastStore((state) => state.showToast);

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const cleanEmail = email.trim();

    if (!cleanEmail) {
      showToast(t("toast.enterEmail"));
      return;
    }

    try {
      setLoading(true);

      const response = await requestPasswordReset(cleanEmail);

      showToast(response.data.message || t("toast.resetSent"));

      setSent(true);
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
        {sent ? (
          <>
            <h1 className="text-xl font-semibold text-foreground">
              {t("successTitle")}
            </h1>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t("successDescription")}
            </p>

            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-6 w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
            >
              {t("requestNewLink")}
            </button>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="mt-3 w-full rounded-lg border border-border bg-background py-2 text-sm font-medium text-foreground"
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
                  {t("emailLabel")}
                </label>

                <input
                  type="email"
                  placeholder={t("emailPlaceholder")}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
              >
                {loading
                  ? t("sendingResetLink")
                  : t("sendResetLink")}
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