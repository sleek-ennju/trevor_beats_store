import type { Beat } from "@/types/beat";
import type { Filters } from "@/types/search";

function matchesTempo(bpm: number, tempo?: Filters["tempo"]): boolean {
  if (!tempo) return true;

  if (tempo === "under-120") return bpm < 120;
  if (tempo === "120-140") return bpm >= 120 && bpm <= 140;
  if (tempo === "140-plus") return bpm > 140;

  return true;
}

function matchesPrice(price: number, priceFilter?: Filters["price"]): boolean {
  if (!priceFilter) return true;

  if (priceFilter === "under-30") return price < 30;
  if (priceFilter === "30-50") return price >= 30 && price <= 50;
  if (priceFilter === "50-plus") return price > 50;

  return true;
}

function sortBeats(beats: Beat[], sort?: Filters["sort"]): Beat[] {
  const cloned = [...beats];

  switch (sort) {
    case "oldest":
      return cloned.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    case "price-low":
      return cloned.sort((a, b) => a.price - b.price);
    case "price-high":
      return cloned.sort((a, b) => b.price - a.price);
    case "newest":
    default:
      return cloned.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }
}

export function filterBeats(
  beats: Beat[],
  query: string,
  filters: Filters
): Beat[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = beats.filter((beat) => {
    const matchesQuery =
      !normalizedQuery ||
      beat.title.toLowerCase().includes(normalizedQuery) ||
      beat.genre.toLowerCase().includes(normalizedQuery) ||
      beat.mood.toLowerCase().includes(normalizedQuery);

    const matchesGenre =
      !filters.genre || beat.genre.toLowerCase() === filters.genre;

    const matchesMood =
      !filters.mood || beat.mood.toLowerCase() === filters.mood;

    return (
      matchesQuery &&
      matchesGenre &&
      matchesMood &&
      matchesTempo(beat.bpm, filters.tempo) &&
      matchesPrice(beat.price, filters.price)
    );
  });

  return sortBeats(filtered, filters.sort);
}