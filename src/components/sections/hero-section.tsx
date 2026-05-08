import { getBeats } from "@/lib/api/beats-api";
import { HeroSectionClient } from "./hero-section-client";


export async function HeroSection() {
  const result = await getBeats({
    page: 1,
    limit: 1,
    sort: "newest",
  }).catch(() => null);

  const latestBeat = result?.beats[0] ?? null;

  return <HeroSectionClient latestBeat={latestBeat} />;
}