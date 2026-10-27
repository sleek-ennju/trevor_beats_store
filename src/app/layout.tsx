import type { Metadata } from "next";
import "./globals.css";

import { inter, sora } from "@/lib/fonts";
import { ThemeProvider } from "@/components/providers/theme-provider";

export const metadata: Metadata = {
  title: "Trevor Beats",
  description: "Premium beats for artists ready to stand out.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <link rel="icon" href="/essentials/favicon.ico" />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href="/essentials/trevor-fav--32x32.png"
      />
      <link rel="shortcut icon" href="/essentials/favicon.ico" />
      <body
        className={`${inter.variable} ${sora.variable} min-h-screen bg-background text-foreground antialiased`}
      >
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
