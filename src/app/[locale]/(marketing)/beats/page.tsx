import type { Metadata } from "next";
import { BeatsStoreContent } from "@/components/beats/beats-store-content";

export const metadata: Metadata = {
  title: "Browse Beats",
  description:
    "Browse premium trap, drill, afro, hip-hop, dancehall, and R&B beats by Trevor Beats. Search, filter, preview, and license the right sound for your next release.",
  alternates: {
    canonical: "/beats",
  },
  openGraph: {
    title: "Browse Beats | Trevor Beats",
    description:
      "Search and preview premium beats by genre, mood, BPM, and style.",
    url: "/beats",
    siteName: "Trevor Beats",
    type: "website",
    images: [
      {
        url: "/essentials/trevor-og.png",
        width: 1200,
        height: 630,
        alt: "Trevor Beats store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Browse Beats | Trevor Beats",
    description:
      "Find premium beats and license the right sound for your next release.",
    images: ["/essentials/trevor-og.png"],
  },
};

export default function BeatsStorePage() {
  return <BeatsStoreContent />;
}