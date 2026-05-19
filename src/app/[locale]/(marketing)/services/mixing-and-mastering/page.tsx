import type { Metadata } from "next";
import { MixingMasteringContent } from "@/components/services/mixing-mastering-content";


export const metadata: Metadata = {
  title: "Mixing & Mastering | Trevor Beats",
  description:
    "Book professional mixing and mastering from Trevor Beats with clean sound, vocal clarity, free revisions, and secure checkout.",
  alternates: {
    canonical: "/services/mixing-and-mastering",
  },
  openGraph: {
    title: "Mixing & Mastering | Trevor Beats",
    description:
      "Get your track mixed and mastered professionally by Trevor Beats.",
    url: "/services/mixing-and-mastering",
    type: "website",
  },
};

export default function MixingAndMasteringPage() {
  return <MixingMasteringContent />;
}