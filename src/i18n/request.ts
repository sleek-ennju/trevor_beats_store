import { getRequestConfig } from "next-intl/server";

import { routing } from "./routing";

type AppLocale = (typeof routing.locales)[number];

function isAppLocale(locale: string | undefined): locale is AppLocale {
  return routing.locales.includes(locale as AppLocale);
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requestedLocale = await requestLocale;

  const safeLocale: AppLocale = isAppLocale(requestedLocale)
    ? requestedLocale
    : routing.defaultLocale;

  return {
    locale: safeLocale,
    messages: (await import(`../messages/${safeLocale}.json`)).default,
  };
});