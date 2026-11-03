import type { Metadata } from "next";

import { HeroSection } from "@/components/sections/hero-section";
import { FeaturedBeatsSection } from "@/components/sections/featured-beats-section";
import { BrowseByCategorySection } from "@/components/sections/browse-by-category-section";
import { MusicServicesSection } from "@/components/sections/music-services-section";
import { WhyArtistsChooseSection } from "@/components/sections/why-artists-choose-section";
import { CtaBannerSection } from "@/components/sections/cta-banner-section";
import { TrustedByIndustryProsSection } from "@/components/sections/trusted-by-industry-pros-section";

export const dynamic = "force-static";
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Premium Beats for Artists Ready to Stand Out",
  description:
    "Explore premium beats by Trevor Beats. Preview trap, drill, afro, hip-hop, and R&B instrumentals built for artists ready to release their next hit.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Trevor Beats | Premium Beats for Artists",
    description:
      "Find your next sound. Preview premium beats and explore licensing options from Trevor Beats.",
    url: "/",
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
    title: "Trevor Beats | Premium Beats for Artists",
    description:
      "Preview premium beats and license the right sound for your next release.",
    images: ["/essentials/trevor_word_black.png"],
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedBeatsSection />
      <BrowseByCategorySection />
      <MusicServicesSection />
      <WhyArtistsChooseSection />
      <CtaBannerSection />
      <TrustedByIndustryProsSection />
    </>
  );
}
