import type { Metadata } from "next";
import "./globals.css";

import { inter, sora } from "@/lib/fonts";
import { ThemeProvider } from "@/components/providers/theme-provider";

export const metadata: Metadata = {
  title: "Trevor Beats",
  description: "Premium beats for artists ready to stand out.",
  icons: {
    icon: [
      {
        url: "/essentials/trevor-fav-32x32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/essentials/trevor-fav-16x16.png",
        type: "image/png",
        sizes: "16x16",
      },
    ],
    shortcut: "/essentials/trevor-fav-32x32.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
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
