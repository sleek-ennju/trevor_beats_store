import type { Metadata } from "next";
import { LicensingPageContent } from "./licensing-page-content";



export const metadata: Metadata = {
  title: "Beat Licensing | Trevor Beats",
  description:
    "Compare MP3, WAV, Unlimited and Exclusive beat licenses. Learn your rights, distribution limits, downloads and ownership terms before purchasing a Trevor Beats instrumental.",
  keywords: [
    "beat licensing",
    "mp3 lease",
    "wav lease",
    "exclusive beat rights",
    "buy beats online",
    "Trevor Beats",
  ],
};

export default function LicensingPage() {
  return <LicensingPageContent />;
}