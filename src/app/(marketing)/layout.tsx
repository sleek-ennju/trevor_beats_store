import type { Metadata } from "next";
import { Navbar } from "@/components/layouts/navbar/navbar";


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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}