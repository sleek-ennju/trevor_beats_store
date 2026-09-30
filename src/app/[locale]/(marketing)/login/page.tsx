"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { AuthPageShell } from "@/components/auth/auth-page-shell";

export default function LoginPage() {
  const t = useTranslations("LoginPage");

  const router = useRouter();
  const searchParams = useSearchParams();

  const login = useAuthStore((state) => state.login);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);
  const showToast = useCartToastStore((state) => state.showToast);

  const redirectTo = searchParams.get("redirect") ?? "/beats";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!email || !password) {
      showToast(t("toast.fillFields"));
      return;
    }

    try {
      setLoading(true);

      const message = await login(email, password);

      showToast(message || t("toast.loginSuccess"));
      router.push(redirectTo);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t("toast.loginFailed");

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const message = await loginWithGoogle();

      showToast(message || t("toast.googleSuccess"));
      router.push(redirectTo);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t("toast.googleFailed");

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthPageShell>
      <div className="w-full rounded-2xl border border-border bg-card/95 p-6 shadow-2xl shadow-black/10 backdrop-blur-sm dark:shadow-black/35">
        <h1 className="text-xl font-semibold text-foreground">
          {t("title")}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          {t("noAccount")}{" "}
          <button
            type="button"
            className="cursor-pointer text-primary"
            onClick={() => router.push("/signup")}
          >
            {t("signup")}
          </button>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-sm text-muted-foreground">
              {t("emailLabel")}
            </label>

            <input
              type="text"
              placeholder={t("emailPlaceholder")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="text-sm text-muted-foreground">
                {t("passwordLabel")}
              </label>

              <button
                type="button"
                className="cursor-pointer text-xs text-primary"
                onClick={() => router.push("/forgot-password")}
              >
                {t("forgotPassword")}
              </button>
            </div>

            <div className="relative mt-2">
              <input
                type={showPassword ? "text" : "password"}
                placeholder={t("passwordPlaceholder")}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? t("hidePassword") : t("showPassword")
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-white transition disabled:opacity-70"
          >
            {loading ? t("signingIn") : t("signin")}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">{t("or")}</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background py-2 text-sm font-medium disabled:opacity-70"
        >
          <FcGoogle size={18} />
          {t("googleSignin")}
        </button>
      </div>
    </AuthPageShell>
  );
}
