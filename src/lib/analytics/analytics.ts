import { readAnalyticsConsent } from "@/lib/analytics/consent";

export type AnalyticsEventName =
  | "page_view"
  | "search"
  | "filter_beats"
  | "view_item_list"
  | "select_item"
  | "view_item"
  | "preview_start"
  | "like_beat"
  | "share"
  | "free_download"
  | "select_license"
  | "add_to_cart"
  | "remove_from_cart"
  | "view_cart"
  | "begin_checkout"
  | "add_payment_info"
  | "checkout_error"
  | "purchase"
  | "payment_cancelled";

export type AnalyticsParameters = Record<string, unknown>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Queues a privacy-safe browser event only after analytics consent. Revenue
 * events remain server-authoritative and should be deduplicated by transaction ID.
 */
export function trackEvent(
  name: AnalyticsEventName,
  parameters: AnalyticsParameters = {},
) {
  if (typeof window === "undefined" || readAnalyticsConsent() !== "granted") {
    return;
  }

  window.dataLayer = window.dataLayer ?? [];
  // Google reads queued commands in the same format as its gtag function.
  function queue(...command: unknown[]) {
    window.dataLayer?.push(Object.assign(arguments, command));
  }
  const path = window.location.pathname;
  if (/^\/(?:en|fr)\/(?:admin|dashboard|login|signup|forgot-password|reset-password|email-verified|payment_success|payment_cancel)(?:\/|$)/.test(path)) return;
  queue("event", name, {
    ...parameters,
    page_location: window.location.origin + path,
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
  });
}

export function beatAnalyticsItem(beat: {
  id: string;
  title: string;
  price?: number;
  genre?: string;
  mood?: string;
  bpm?: number;
  key?: string;
}) {
  return {
    item_id: beat.id,
    item_name: beat.title,
    price: beat.price,
    item_category: beat.genre,
    item_category2: beat.mood,
    bpm: beat.bpm,
    musical_key: beat.key,
  };
}
