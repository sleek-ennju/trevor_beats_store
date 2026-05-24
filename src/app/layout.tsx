import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";

import { inter, sora } from "@/lib/fonts";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { IntroLoaderProvider } from "@/components/providers/intro-loader-provider";
import { CartToast } from "@/components/cart/cart-toast";

export const metadata: Metadata = {
  title: "Trevor Beats",
  description: "Premium beats for artists ready to stand out.",
};

const INTRO_LOADER_COOKIE = "trevorbeats-intro-loader-seen";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const hasSeenIntro = cookieStore.get(INTRO_LOADER_COOKIE)?.value === "true";

  return (
    <html lang="en" suppressHydrationWarning>
        <link rel="icon" href="/essentials/favicon.ico" />
        <link rel="icon" type="image/png" sizes="32x32" href="/essentials/trevor-fav--32x32.png" />
        <link rel="shortcut icon" href="/essentials/favicon.ico" />
      <body
        className={`${inter.variable} ${sora.variable} min-h-screen bg-background text-foreground antialiased`}
      >
        <ThemeProvider>
          <IntroLoaderProvider initialShouldShow={!hasSeenIntro}>
            {children}

            <CartToast />
          </IntroLoaderProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}