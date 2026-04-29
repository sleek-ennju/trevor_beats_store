import type { Beat } from "@/types/beat";

export const beats: Beat[] = [
  {
    id: "dark-trap-1",
    slug: "dark-trap-type-beat",
    title: "Dark Trap Type Beat",
    price: 49.99,
    bpm: 140,
    key: "F Minor",
    image: "/essentials/featured-beat-1.png",
    audioUrl: "/essentials/previews/featured-beat-1.mp3",
    genre: "trap",
    mood: "dark",
    createdAt: "2026-04-01",
  },
  {
    id: "drill-1",
    slug: "cold-drill-anthem",
    title: "Cold Drill Anthem",
    price: 39.99,
    bpm: 145,
    key: "D Minor",
    image: "/essentials/featured-beat-2.png",
    audioUrl: "/essentials/previews/featured-beat-2.mp3",
    genre: "drill",
    mood: "aggressive",
    createdAt: "2026-04-03",
  },
  {
    id: "afro-1",
    slug: "sunset-afro-groove",
    title: "Sunset Afro Groove",
    price: 29.99,
    bpm: 112,
    key: "A Major",
    image: "/essentials/featured-beat-3.png",
    audioUrl: "/essentials/previews/featured-beat-1.mp3",
    genre: "afro",
    mood: "chill",
    createdAt: "2026-04-05",
  },
  {
    id: "hiphop-1",
    slug: "midnight-bars",
    title: "Midnight Bars",
    price: 59.99,
    bpm: 132,
    key: "C Minor",
    image: "/essentials/featured-beat-4.png",
    audioUrl: "/essentials/previews/featured-beat-2.mp3",
    genre: "hip-hop",
    mood: "melodic",
    createdAt: "2026-04-09",
  },
  {
    id: "trap-5",
    slug: "night-vision",
    title: "Night Vision",
    price: 54.99,
    bpm: 138,
    key: "G Minor",
    image: "/essentials/featured-beat-1.png",
    audioUrl: "/essentials/previews/featured-beat-1.mp3",
    genre: "trap",
    mood: "aggressive",
    createdAt: "2026-04-10",
  },
  {
    id: "rnb-1",
    slug: "velvet-motion",
    title: "Velvet Motion",
    price: 34.99,
    bpm: 118,
    key: "E Minor",
    image: "/essentials/featured-beat-2.png",
    audioUrl: "/essentials/previews/featured-beat-2.mp3",
    genre: "rnb",
    mood: "emotional",
    createdAt: "2026-04-11",
  },
  {
    id: "dancehall-1",
    slug: "island-pressure",
    title: "Island Pressure",
    price: 44.99,
    bpm: 126,
    key: "B Minor",
    image: "/essentials/featured-beat-3.png",
    audioUrl: "/essentials/previews/featured-beat-1.mp3",
    genre: "dancehall",
    mood: "chill",
    createdAt: "2026-04-12",
  },
  {
    id: "trap-6",
    slug: "shadow-runner",
    title: "Shadow Runner",
    price: 49.99,
    bpm: 142,
    key: "C# Minor",
    image: "/essentials/featured-beat-4.png",
    audioUrl: "/essentials/previews/featured-beat-2.mp3",
    genre: "trap",
    mood: "dark",
    createdAt: "2026-04-13",
  },
];

export function getBeatBySlug(slug: string) {
  return beats.find((beat) => beat.slug === slug) ?? null;
}

export function getFeaturedBeats(limit = 4) {
  return beats.slice(0, limit);
}

export function getRelatedBeats({
  currentSlug,
  genre,
  mood,
  limit = 4,
}: {
  currentSlug: string;
  genre: string;
  mood?: string;
  limit?: number;
}) {
  return beats
    .filter((beat) => beat.slug !== currentSlug)
    .sort((a, b) => {
      const aScore =
        Number(a.genre === genre) * 2 + Number(mood ? a.mood === mood : false);
      const bScore =
        Number(b.genre === genre) * 2 + Number(mood ? b.mood === mood : false);

      return bScore - aScore;
    })
    .slice(0, limit);
}