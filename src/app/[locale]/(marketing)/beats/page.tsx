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
        url: "/essentials/trevor_word_black.png",
        width: 3423,
        height: 1064,
        alt: "Trevor Beats logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Browse Beats | Trevor Beats",
    description:
      "Find premium beats and license the right sound for your next release.",
    images: ["/essentials/trevor_word_black.png"],
  },
};

export default function BeatsStorePage() {
  return <BeatsStoreContent />;
}
