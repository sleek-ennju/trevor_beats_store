import type { Metadata } from "next";
import { SongwritingContent } from "@/components/services/songwriting-content";


export const metadata: Metadata = {
  title: "Songwriting | Trevor Beats",
  description:
    "Book professional songwriting support from Trevor Beats. Get custom-written lyrics and song concepts tailored to your sound.",
  alternates: {
    canonical: "/services/songwriting",
  },
  openGraph: {
    title: "Songwriting | Trevor Beats",
    description:
      "Get custom songwriting support for lyrics, melodies, hooks, and full song concepts.",
    url: "/services/songwriting",
    type: "website",
  },
};

export default function SongwritingPage() {
  return <SongwritingContent />;
}