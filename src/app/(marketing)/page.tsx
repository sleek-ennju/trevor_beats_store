import { HeroSection } from "@/components/sections/hero-section";
import { FeaturedBeatsSection } from "@/components/sections/featured-beats-section";
import { BrowseByCategorySection } from "@/components/sections/browse-by-category-section";
import { MusicServicesSection } from "@/components/sections/music-services-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedBeatsSection />
      <BrowseByCategorySection />
      <MusicServicesSection />
    </>
  );
}