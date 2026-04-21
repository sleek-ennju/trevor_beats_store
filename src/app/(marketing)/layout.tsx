import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/navbar/navbar";
import { AudioPreviewProvider } from "@/components/audio/audio-preview-provider";
import { Footer } from "@/components/layouts/footer/footer";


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
      </div>
    </AudioPreviewProvider>
  );
}