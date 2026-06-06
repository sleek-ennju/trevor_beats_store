"use client";

import { useTheme } from "next-themes";
import { usePathname, useRouter } from "next/navigation";
import { Globe2, LogOut, Moon, Sun } from "lucide-react";

import { cn } from "@/lib/utils/utils";
import { useAuthStore } from "@/store/auth-store";
import { useCartToastStore } from "@/store/cart-toast-store";
import { useTranslations } from "next-intl";

export function UserSettingsPageContent() {
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("UserSettings");

  const logout = useAuthStore((state) => state.logout);
  const showToast = useCartToastStore((state) => state.showToast);

  const currentLocale = pathname.startsWith("/fr") ? "fr" : "en";

  const handleLanguageChange = (locale: "en" | "fr") => {
    const pathWithoutLocale = pathname.replace(/^\/(en|fr)(?=\/|$)/, "");
    const nextPath = `/${locale}${pathWithoutLocale || ""}`;

    router.replace(nextPath);
  };

  const handleLogout = async () => {
    await logout();
    showToast(t("loggedOut"));
  };

  return (
    <div className="space-y-6 pb-16">
      <section className="rounded-4xl border border-border bg-card/80 p-6 shadow-sm md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          {t("eyebrow")}
        </p>

        <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground md:text-4xl">
          {t("title")}
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          {t("description")}
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <SettingsCard
          icon={Moon}
          title={t("appearance")}
          description={t("appearanceDescription")}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setTheme("light")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors",
                resolvedTheme === "light"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              <Sun className="h-4 w-4" />
              {t("light")}
            </button>

            <button
              type="button"
              onClick={() => setTheme("dark")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors",
                resolvedTheme === "dark"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              <Moon className="h-4 w-4" />
              {t("dark")}
            </button>
          </div>
        </SettingsCard>

        <SettingsCard
          icon={Globe2}
          title={t("language")}
          description={t("languageDescription")}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleLanguageChange("en")}
              className={cn(
                "rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors",
                currentLocale === "en"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              {t("english")}
            </button>

            <button
              type="button"
              onClick={() => handleLanguageChange("fr")}
              className={cn(
                "rounded-2xl border px-4 py-3 text-sm font-semibold transition-colors",
                currentLocale === "fr"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
              )}
            >
              {t("french")}
            </button>
          </div>
        </SettingsCard>

        <SettingsCard
          icon={LogOut}
          title={t("account")}
          description={t("accountDescription")}
        >
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/15 bg-red-500/5 px-5 py-4 text-sm font-semibold text-red-500 transition-colors hover:bg-red-500/10"
          >
            <LogOut className="h-4 w-4" />
            {t("logout")}
          </button>
        </SettingsCard>
      </section>
    </div>
  );
}

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-4xl border border-border bg-card/80 p-6 shadow-sm">
      <div className="mb-5 flex items-start gap-4">
        <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>

        <div>
          <h2 className="font-heading text-xl font-semibold text-foreground">
            {title}
          </h2>

          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      {children}
    </article>
  );
}