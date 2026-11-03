import type { Metadata } from "next";
import { AudioPreviewProvider } from "@/components/audio/audio-preview-provider";
import { DeferredStickyPlayer } from "@/components/beats/deferred-sticky-player";
import { DeferredCartToast } from "@/components/cart/deferred-cart-toast";
import { Navbar } from "@/components/layouts/navbar/navbar";
import { Footer } from "@/components/layouts/footer/footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.trevorbeats.com"),
  title: {
    default: "Trevor Beats | Premium Beats for Artists",
    template: "%s | Trevor Beats",
  },
  description:
    "Discover premium trap, drill, afro, hip-hop, and R&B beats by Trevor Beats. Preview instrumentals, select licenses, and find the right sound for your next release.",
  applicationName: "Trevor Beats",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Trevor Beats | Premium Beats for Artists",
    description:
      "Preview premium beats, explore licenses, and find the right sound for your next release.",
    url: "/",
    siteName: "Trevor Beats",
    type: "website",
    images: [
      {
        url: "/essentials/trevor_word_black.png",
        width: 3423,
        height: 1064,
        alt: "Trevor Beats logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Trevor Beats | Premium Beats for Artists",
    description:
      "Discover premium beats and license the right sound for your next release.",
    images: ["/essentials/trevor_word_black.png"],
  },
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

        <main className="flex-1 pb-36 md:pb-28">{children}</main>

        <Footer />

        <DeferredStickyPlayer />
        <DeferredCartToast />
      </div>
    </AudioPreviewProvider>
  );
}
