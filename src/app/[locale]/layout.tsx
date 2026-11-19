import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

import { routing } from "@/i18n/routing";
import { AnalyticsConsentProvider } from "@/components/analytics/analytics-consent-provider";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{
    locale: string;
  }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "en" | "fr")) {
    notFound();
  }

  // Supplying the locale from the route keeps next-intl from reading request
  // headers and allows public locale routes to be prerendered when their data
  // dependencies are cacheable.
  setRequestLocale(locale);

  const messages = await getMessages();

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <AnalyticsConsentProvider locale={locale}>
        {children}
      </AnalyticsConsentProvider>
    </NextIntlClientProvider>
  );
}
