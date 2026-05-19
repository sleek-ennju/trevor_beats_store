import type { Metadata } from "next";

import { MusicPromotionContent } from "@/components/services/music-promotion-content";

export const metadata: Metadata = {
  title: "Music Promotion | Trevor Beats",
  description:
    "Promote your music with Trevor Beats through Motion Campaign and Mass Motion Campaign packages built to create visibility, social proof, and audience engagement.",
  alternates: {
    canonical: "/services/music-promotion",
  },
  openGraph: {
    title: "Music Promotion | Trevor Beats",
    description:
      "Choose between Motion Campaign and Mass Motion Campaign to push your song across Trevor’s audience ecosystem and wider creator networks.",
    url: "/services/music-promotion",
    type: "website",
  },
};

export default function MusicPromotionPage() {
  return <MusicPromotionContent />;
}