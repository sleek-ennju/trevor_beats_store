import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/navbar/navbar";
import { AudioPreviewProvider } from "@/components/audio/audio-preview-provider";
import { Footer } from "@/components/layouts/footer/footer";
import { StickyPlayerShell } from "@/components/beats/sticky-player-shell";
import { CartToast } from "@/components/cart/cart-toast";



export const metadata: Metadata = {
  title: "Trevor Beats",
  description: "Premium beats for artists ready to stand out.",
};

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AudioPreviewProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <StickyPlayerShell />
        <CartToast />
      </div>
    </AudioPreviewProvider>
  );
}