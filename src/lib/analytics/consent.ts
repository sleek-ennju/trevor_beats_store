export const ANALYTICS_CONSENT_COOKIE = "tb_analytics_consent";
export const ANALYTICS_CONSENT_EVENT = "trevor:analytics-consent-change";
export const OPEN_COOKIE_SETTINGS_EVENT = "trevor:open-cookie-settings";

export type AnalyticsConsent = "granted" | "denied";

export function readAnalyticsConsent(): AnalyticsConsent | null {
  if (typeof document === "undefined") return null;

  const match = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${ANALYTICS_CONSENT_COOKIE}=`));
  const value = match?.split("=")[1];

  return value === "granted" || value === "denied" ? value : null;
}

export function writeAnalyticsConsent(consent: AnalyticsConsent) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${ANALYTICS_CONSENT_COOKIE}=${consent}; Path=/; Max-Age=15552000; SameSite=Lax${secure}`;
  window.dispatchEvent(
    new CustomEvent(ANALYTICS_CONSENT_EVENT, { detail: consent }),
  );
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}
