import type { Metadata } from "next";
import { StudioBookingContent } from "@/components/studio/studio-booking-content";


export const metadata: Metadata = {
  title: "Book a Studio Session | Trevor Beats",
  description:
    "Book a professional recording session with Trevor Beats. Choose your date, session duration, and pay securely online.",
  alternates: {
    canonical: "/studio-booking",
  },
  openGraph: {
    title: "Book a Studio Session | Trevor Beats",
    description:
      "Record your music in a professional studio environment with high-quality equipment and expert guidance.",
    url: "/studio-booking",
    type: "website",
  },
};

export default function StudioBookingPage() {
  return <StudioBookingContent />;
}