"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, Cookie, X } from "lucide-react";

import {
  type AnalyticsConsent,
  OPEN_COOKIE_SETTINGS_EVENT,
  readAnalyticsConsent,
  writeAnalyticsConsent,
} from "@/lib/analytics/consent";
import { trackEvent } from "@/lib/analytics/analytics";

const copy = {
  en: {
    title: "Your privacy, your choice",
    description:
      "We use optional analytics to understand how people discover beats and where the buying experience can be improved. Essential cookies keep the site working.",
    accept: "Accept analytics",
    reject: "Essential only",
    customize: "Customize",
    settingsTitle: "Cookie preferences",
    settingsDescription:
      "Analytics are optional. You can change this choice at any time from Cookie settings in the footer.",
    essentialTitle: "Essential cookies",
    essentialDescription: "Required for core site features and saved choices.",
    alwaysOn: "Always on",
    analyticsTitle: "Analytics cookies",
    analyticsDescription:
      "Help us measure visits, beat discovery and purchase journeys without storing form messages or payment details.",
    save: "Save preferences",
    close: "Close cookie preferences",
  },
  fr: {
    title: "Votre vie privée, votre choix",
    description:
      "Nous utilisons des analyses facultatives pour comprendre comment les visiteurs découvrent les instrumentales et améliorer le parcours d’achat. Les cookies essentiels assurent le fonctionnement du site.",
    accept: "Accepter les analyses",
    reject: "Essentiels uniquement",
    customize: "Personnaliser",
    settingsTitle: "Préférences de cookies",
    settingsDescription:
      "Les analyses sont facultatives. Vous pouvez modifier votre choix à tout moment via les paramètres de cookies dans le pied de page.",
    essentialTitle: "Cookies essentiels",
    essentialDescription: "Nécessaires aux fonctions principales et aux choix enregistrés.",
    alwaysOn: "Toujours actifs",
    analyticsTitle: "Cookies analytiques",
    analyticsDescription:
      "Ils mesurent les visites, la découverte des instrumentales et les parcours d’achat sans enregistrer les messages des formulaires ni les données de paiement.",
    save: "Enregistrer les préférences",
    close: "Fermer les préférences de cookies",
  },
} as const;

type AnalyticsConsentProviderProps = {
  children: React.ReactNode;
  locale: string;
};

export function AnalyticsConsentProvider({
  children,
  locale,
}: AnalyticsConsentProviderProps) {
  const pathname = usePathname();
  const messages = locale === "fr" ? copy.fr : copy.en;
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  const [consent, setConsent] = useState<AnalyticsConsent | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [analyticsReady, setAnalyticsReady] = useState(false);

  useEffect(() => {
    const hydrationTimer = window.setTimeout(() => {
      const savedConsent = readAnalyticsConsent();
      setConsent(savedConsent);
      setAnalyticsEnabled(savedConsent === "granted");
      setIsReady(true);
    }, 0);

    const openSettings = () => {
      setAnalyticsEnabled(readAnalyticsConsent() === "granted");
      setShowSettings(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    return () => {
      window.clearTimeout(hydrationTimer);
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    };
  }, []);

  useEffect(() => {
    if (consent !== "granted" || !measurementId || !analyticsReady) return;

    trackEvent("page_view", {
      send_to: measurementId,
      page_path: pathname,
      page_title: document.title,
      locale,
    });
  }, [analyticsReady, consent, locale, measurementId, pathname]);

  const saveConsent = (nextConsent: AnalyticsConsent) => {
    if (window.gtag) {
      window.gtag("consent", "update", {
        analytics_storage: nextConsent,
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }

    if (nextConsent === "denied") {
      document.cookie
        .split(";")
        .map((entry) => entry.split("=")[0].trim())
        .filter((name) => name === "_ga" || name.startsWith("_ga_"))
        .forEach((name) => {
          document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
        });
      setAnalyticsReady(false);
    }

    writeAnalyticsConsent(nextConsent);
    setConsent(nextConsent);
    setAnalyticsEnabled(nextConsent === "granted");
    setShowSettings(false);
  };

  return (
    <>
      {children}

      {consent === "granted" && measurementId ? (
        <>
          <Script
            id="google-analytics-consent-default"
            strategy="afterInteractive"
          >
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('consent','default',{'analytics_storage':'granted','ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied'});gtag('js',new Date());gtag('config','${measurementId}',{'send_page_view':false});`}
          </Script>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
            strategy="afterInteractive"
            onReady={() => setAnalyticsReady(true)}
          />
        </>
      ) : null}

      {isReady && consent === null && !showSettings ? (
        <section
          aria-label={messages.title}
          className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-4xl rounded-3xl border border-primary/25 bg-card/95 p-5 text-card-foreground shadow-2xl backdrop-blur-xl sm:bottom-5 sm:p-6"
        >
          <div className="flex gap-4">
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary sm:flex">
              <Cookie className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-heading text-lg font-semibold">
                {messages.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                {messages.description}
              </p>
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => saveConsent("granted")}
                  className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  {messages.accept}
                </button>
                <button
                  type="button"
                  onClick={() => saveConsent("denied")}
                  className="rounded-xl border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  {messages.reject}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSettings(true)}
                  className="rounded-xl px-5 py-3 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  {messages.customize}
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {showSettings ? (
        <div
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/65 p-3 backdrop-blur-sm sm:items-center"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowSettings(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            className="w-full max-w-xl rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-2xl sm:p-7"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="cookie-settings-title"
                  className="font-heading text-xl font-semibold"
                >
                  {messages.settingsTitle}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {messages.settingsDescription}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                aria-label={messages.close}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-start justify-between gap-4 rounded-2xl border border-border bg-background p-4">
                <div>
                  <h3 className="font-semibold">{messages.essentialTitle}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {messages.essentialDescription}
                  </p>
                </div>
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wider text-primary">
                  {messages.alwaysOn}
                </span>
              </div>

              <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-border bg-background p-4">
                <span>
                  <span className="flex items-center gap-2 font-semibold">
                    <BarChart3 className="h-4 w-4 text-primary" />
                    {messages.analyticsTitle}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {messages.analyticsDescription}
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={analyticsEnabled}
                  onChange={(event) => setAnalyticsEnabled(event.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-primary"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() =>
                saveConsent(analyticsEnabled ? "granted" : "denied")
              }
              className="mt-6 w-full rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              {messages.save}
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}
