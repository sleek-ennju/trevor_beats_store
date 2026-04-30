import type { Metadata } from "next";
import { BeatsStoreContent } from "@/components/beats/beats-store-content";

export const metadata: Metadata = {
  title: "Browse Beats | Trevor Beats",
  description:
    "Explore high-quality trap, drill, afro, and hip-hop beats by Trevor Beats. Filter by genre, mood, BPM, and find the perfect sound for your next release.",
  alternates: {
    canonical: "/beats",
  },
  openGraph: {
    title: "Browse Beats | Trevor Beats",
    description:
      "Discover premium beats for artists. Trap, drill, afro, and hip-hop instrumentals available for licensing.",
    url: "/beats",
    siteName: "Trevor Beats",
    type: "website",
    images: [
      {
        url: "/trevor-_word_black.png", 
        width: 1200,
        height: 630,
        alt: "Trevor Beats Store",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Browse Beats | Trevor Beats",
    description:
      "Find your next hit. Browse premium beats and license instantly.",
    images: ["/trevor-_word_black.png"],
  },
};

export default function BeatsStorePage() {
  return <BeatsStoreContent />;
}