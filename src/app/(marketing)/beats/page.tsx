import type { Metadata } from "next";
import { BeatsStoreContent } from "@/components/beats/beats-store-content";

export const metadata: Metadata = {
  title: "Beats Store | Trevor Beats",
  description:
    "Browse premium trap, drill, afro, and hip-hop beats by Trevor Beats. Search, filter, preview, and discover the right sound for your next release.",
  alternates: {
    canonical: "/beats",
  },
  openGraph: {
    title: "Beats Store | Trevor Beats",
    description:
      "Browse premium trap, drill, afro, and hip-hop beats by Trevor Beats.",
    url: "/beats",
    siteName: "Trevor Beats",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Beats Store | Trevor Beats",
    description:
      "Browse premium trap, drill, afro, and hip-hop beats by Trevor Beats.",
  },
};

export default function BeatsPage() {
  return <BeatsStoreContent />;
}