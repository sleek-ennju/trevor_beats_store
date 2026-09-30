"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { AuthPageShell } from "@/components/auth/auth-page-shell";

export default function SignupPage() {
  const t = useTranslations("SignupPage");

  const router = useRouter();

  const register = useAuthStore((state) => state.register);
  const loginWithGoogle = useAuthStore((state) => state.loginWithGoogle);

  const showToast = useCartToastStore((state) => state.showToast);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!username || !email || !password || !confirmPassword) {
      showToast(t("toast.fillFields"));
      return;
    }

    if (password !== confirmPassword) {
      showToast(t("toast.passwordMismatch"));
      return;
    }

    try {
      setLoading(true);

      const message = await register({
        username,
        email,
        password,
        confirmPassword,
      });

      showToast(message || t("toast.signupSuccess"));
      router.push("/beats");
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : t("toast.signupFailed");

      showToast(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);

      const message = await loginWithGoogle();

      showToast(message || t("toast.googleSuccess"));
      router.push("/beats");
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
          {t("alreadyHaveAccount")}{" "}
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="font-medium text-primary"
          >
            {t("signin")}
          </button>
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="username" className="text-sm text-muted-foreground">
              {t("usernameLabel")}
            </label>

            <input
              id="username"
              type="text"
              placeholder={t("usernamePlaceholder")}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-sm text-muted-foreground">
              {t("emailLabel")}
            </label>

            <input
              id="email"
              type="email"
              placeholder={t("emailPlaceholder")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm text-muted-foreground">
              {t("passwordLabel")}
            </label>

            <div className="relative mt-2">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t("passwordPlaceholder")}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? t("hidePassword") : t("showPassword")
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="text-sm text-muted-foreground"
            >
              {t("confirmPasswordLabel")}
            </label>

            <input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder={t("confirmPasswordPlaceholder")}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:pointer-events-none disabled:opacity-70"
          >
            {loading ? t("creatingAccount") : t("createAccount")}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">{t("or")}</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-background py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-70"
        >
          <FcGoogle size={18} />
          {t("googleSignup")}
        </button>
      </div>
    </AuthPageShell>
  );
}
