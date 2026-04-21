import { HeroSection } from "@/components/sections/hero-section";
import { FeaturedBeatsSection } from "@/components/sections/featured-beats-section";
import { BrowseByCategorySection } from "@/components/sections/browse-by-category-section";
import { MusicServicesSection } from "@/components/sections/music-services-section";
import { WhyArtistsChooseSection } from "@/components/sections/why-artists-choose-section";
import { CtaBannerSection } from "@/components/sections/cta-banner-section";
import { TrustedByIndustryProsSection } from "@/components/sections/trusted-by-industry-pros-section";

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