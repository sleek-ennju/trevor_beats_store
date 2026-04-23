"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { Beat } from "@/types/beat";
import type { Filters } from "@/types/search";

import { Container } from "@/components/ui/container";
import { SearchBar } from "@/components/beats/search-bar";
import { FilterBar } from "@/components/beats/filter-bar";
import { NoResults } from "@/components/beats/no-results";
import { BeatCard } from "@/components/beats/beat-card";
import { ActiveFilterChips } from "@/components/beats/active-filter-chips";
import { PaginationControls } from "@/components/beats/pagination-controls";
import { MobileFiltersDrawer } from "@/components/beats/mobile-filters-drawer";

import {
  buildBeatsSearchParams,
  filtersFromSearchParams,
} from "@/lib/beats/filter-query";
import { filterBeats } from "@/lib/beats/filter-beats";

const mockBeats: Beat[] = [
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

const suggestionTerms = [
  "Dark Trap",
  "Afrobeat",
  "Drill",
  "Hip-Hop",
  "Melodic Trap",
  "Aggressive",
];

const DESKTOP_PAGE_SIZE = 8;
const MOBILE_LOAD_SIZE = 4;

export function BeatsStoreContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleMobileCount, setVisibleMobileCount] = useState(MOBILE_LOAD_SIZE);

  const parsed = useMemo(
    () => filtersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams]
  );

  const query = parsed.query;
  const filters = parsed.filters;

  const filteredResults = useMemo(() => {
    return filterBeats(mockBeats, query, filters);
  }, [query, filters]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredResults.length / DESKTOP_PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (safeCurrentPage - 1) * DESKTOP_PAGE_SIZE;
    return filteredResults.slice(start, start + DESKTOP_PAGE_SIZE);
  }, [filteredResults, safeCurrentPage]);

  const mobileVisibleResults = useMemo(() => {
    return filteredResults.slice(0, visibleMobileCount);
  }, [filteredResults, visibleMobileCount]);

  const syncUrl = (nextQuery: string, nextFilters: Filters) => {
    const params = buildBeatsSearchParams(nextQuery, nextFilters);
    const queryString = params.toString();

    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  const resetPageViews = () => {
    setCurrentPage(1);
    setVisibleMobileCount(MOBILE_LOAD_SIZE);
  };

  const handleSearch = (value: string) => {
    resetPageViews();
    syncUrl(value, filters);
  };

  const handleFiltersChange = (nextFilters: Filters) => {
    resetPageViews();
    syncUrl(query, nextFilters);
  };

  const handleRemoveFilter = <K extends keyof Filters>(key: K) => {
    const nextFilters: Filters = {
      ...filters,
      [key]: undefined,
    };

    resetPageViews();
    syncUrl(query, nextFilters);
  };

  const clearFilters = () => {
    resetPageViews();
    syncUrl("", {});
  };

  const hasActiveFilters =
    Boolean(query.trim()) || Object.values(filters).some(Boolean);

  const hasMoreMobileResults =
    mobileVisibleResults.length < filteredResults.length;

  return (
    <Container size="wide" className="py-10">
      <section className="relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="absolute inset-0">
          <Image
            src="/essentials/beats-hero-bg.jpg"
            alt="Beats background"
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        </div>

        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(30,166,84,0.30)_0%,rgba(10,10,10,0.65)_42%,rgba(10,10,10,0.35)_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,rgba(30,166,84,0.25),transparent_45%)]" />

        <div className="relative z-10">
          <h1 className="text-2xl font-semibold text-white md:text-3xl">
            Beats Store
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-white/80 md:text-base">
            Browse high-quality trap, drill, afro, and hip-hop beats produced by
            Trevor Beats.
          </p>
        </div>
      </section>

      <div className="mt-6">
        <SearchBar suggestions={suggestionTerms} onSearch={handleSearch} />
      </div>

      <ActiveFilterChips
        query={query}
        filters={filters}
        onClearQuery={() => {
          resetPageViews();
          syncUrl("", filters);
        }}
        onRemoveFilter={handleRemoveFilter}
        onClearAll={clearFilters}
      />

      <div className="mt-4">
        <div className="hidden md:block">
          <FilterBar filters={filters} onChange={handleFiltersChange} />
        </div>

        <div className="md:hidden">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="mt-10">
        {filteredResults.length === 0 && hasActiveFilters ? (
          <NoResults onClear={clearFilters} />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-6 md:hidden">
              {mobileVisibleResults.map((beat) => (
                <BeatCard
                  key={beat.id}
                  id={beat.id}
                  title={beat.title}
                  price={beat.price}
                  bpm={beat.bpm}
                  keyLabel={beat.key}
                  imageSrc={beat.image}
                  previewSrc={beat.audioUrl}
                  href={`/beats/${beat.slug}`}
                />
              ))}
            </div>

            <div className="hidden grid-cols-2 gap-6 md:grid lg:grid-cols-3 xl:grid-cols-4">
              {paginatedResults.map((beat) => (
                <BeatCard
                  key={beat.id}
                  id={beat.id}
                  title={beat.title}
                  price={beat.price}
                  bpm={beat.bpm}
                  keyLabel={beat.key}
                  imageSrc={beat.image}
                  previewSrc={beat.audioUrl}
                  href={`/beats/${beat.slug}`}
                />
              ))}
            </div>

            {hasMoreMobileResults && (
              <div className="mt-8 flex justify-center md:hidden">
                <button
                  type="button"
                  onClick={() =>
                    setVisibleMobileCount((prev) => prev + MOBILE_LOAD_SIZE)
                  }
                  className="rounded-lg bg-primary px-5 py-3 font-medium text-white transition-colors hover:bg-primary-hover"
                >
                  Load more
                </button>
              </div>
            )}

            <div className="mt-10">
              <PaginationControls
                currentPage={safeCurrentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </div>
          </>
        )}
      </div>

      <MobileFiltersDrawer
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        filters={filters}
        onChange={handleFiltersChange}
      />
    </Container>
  );
}