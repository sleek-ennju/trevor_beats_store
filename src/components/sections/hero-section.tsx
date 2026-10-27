import { getHomepageBeats } from "@/lib/api/beats-api";
import { HeroSectionClient } from "./hero-section-client";

export async function HeroSection() {
  const beats = await getHomepageBeats().catch(() => []);

  const latestBeat = beats[0] ?? null;

  return <HeroSectionClient latestBeat={latestBeat} />;
}
