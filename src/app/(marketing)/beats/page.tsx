"use client";

import { useMemo, useState } from "react";
import type { Beat } from "@/types/beat";
import type { Filters } from "@/types/search";
import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/beats/search-bar";
import { FilterBar } from "@/components/beats/filter-bar";
import { NoResults } from "@/components/beats/no-results";
import { BeatCard } from "@/components/beats/beat-card";

const mockBeats: Beat[] = [
  {
    id: "dark-trap-1",
    title: "Dark Trap Type Beat",
    price: 49.99,
    bpm: 140,
    key: "F Minor",
    image: "/essentials/featured-beat-1.png",
    audioUrl: "/essentials/previews/featured-beat-1.mp3",
    genre: "Trap",
    mood: "Dark",
    createdAt: "2026-04-01",
  },
  {
    id: "dark-trap-2",
    title: "Dark Trap Type Beat",
    price: 49.99,
    bpm: 140,
    key: "F Minor",
    image: "/essentials/featured-beat-2.png",
    audioUrl: "/essentials/previews/featured-beat-2.mp3",
    genre: "Trap",
    mood: "Dark",
    createdAt: "2026-04-03",
  },
  {
    id: "dark-trap-3",
    title: "Dark Trap Type Beat",
    price: 49.99,
    bpm: 140,
    key: "F Minor",
    image: "/essentials/featured-beat-3.png",
    audioUrl: "/essentials/previews/featured-beat-3.mp3",
    genre: "Trap",
    mood: "Dark",
    createdAt: "2026-04-05",
  },
  {
    id: "dark-trap-4",
    title: "Dark Trap Type Beat",
    price: 49.99,
    bpm: 140,
    key: "F Minor",
    image: "/essentials/featured-beat-4.png",
    audioUrl: "/essentials/previews/featured-beat-4.mp3",
    genre: "Trap",
    mood: "Dark",
    createdAt: "2026-04-09",
  },
];

const suggestionTerms = [
  "Dark Trap",
  "Afrobeat",
  "Drill",
  "Hip-Hop",
  "Melodic Trap",
  "Aggressive",
];

export default function BeatsPage() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>({});

  const results = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return mockBeats.filter((beat) => {
      if (!normalizedQuery) {
        return true;
      }

      return (
        beat.title.toLowerCase().includes(normalizedQuery) ||
        beat.genre.toLowerCase().includes(normalizedQuery) ||
        beat.mood.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [query]);

  const clearFilters = () => {
    setQuery("");
    setFilters({});
  };

  const hasActiveFilters =
    Boolean(query.trim()) ||
    Object.values(filters).some(Boolean);

  return (
    <Container size="wide" className="py-10">
      <section className="overflow-hidden rounded-3xl bg-[linear-gradient(90deg,rgba(30,166,84,0.30)_0%,rgba(10,10,10,0.55)_42%,rgba(10,10,10,0.25)_100%)] p-6 md:p-8">
        <h1 className="text-2xl font-semibold text-white md:text-3xl">
          Beats Store
        </h1>

        <p className="mt-3 max-w-2xl text-sm text-white/80 md:text-base">
          Browse high-quality trap, drill, afro, and hip-hop beats produced by Trevor Beats.
        </p>
      </section>

      <div className="mt-6">
        <SearchBar
          suggestions={suggestionTerms}
          onSearch={(value) => setQuery(value)}
        />
      </div>

      {query.trim() && (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-sm">
            <span className="text-muted-foreground">Keyword:</span>
            <span className="text-foreground">{query}</span>
          </div>

          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Clear all
          </button>
        </div>
      )}

      <FilterBar filters={filters} onChange={setFilters} />

      <div className="mt-10">
        {results.length === 0 && hasActiveFilters ? (
          <NoResults onClear={clearFilters} />
        ) : (
          <div className="grid grid-cols-2 gap-6 md:grid-cols-3 xl:grid-cols-4">
            {results.map((beat) => (
              <BeatCard
                key={beat.id}
                id={beat.id}
                title={beat.title}
                price={beat.price}
                bpm={beat.bpm}
                keyLabel={beat.key}
                imageSrc={beat.image}
                previewSrc={beat.audioUrl}
                href={`/beats/${beat.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </Container>
  );
}