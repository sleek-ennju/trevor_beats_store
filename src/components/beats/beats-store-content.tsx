"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "@/components/ui/smart-image";
import { SlidersHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";

import type { Filters } from "@/types/search";
import type { Beat } from "@/types/beat";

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
import { getBeats, type BeatsQueryParams } from "@/lib/api/beats-api";
import { trackEvent } from "@/lib/analytics/analytics";

const suggestionTerms = [
  "Dark Trap",
  "Afrobeat",
  "Drill",
  "Hip-Hop",
  "Melodic Trap",
  "Aggressive",
  "Trap",
  "R&B",
  "Dancehall",
  "Chill",
];

const DESKTOP_PAGE_SIZE = 8;
const MOBILE_LOAD_SIZE = 4;
const API_FETCH_LIMIT = 100;

type PriceFilter = "under-30" | "30-50" | "50-plus";
type TempoFilter = "under-120" | "120-140" | "140-plus";
type AddedFilter = "newest" | "oldest" | "price-low" | "price-high";

type ExtendedFilters = Filters & {
  genre?: string;
  price?: PriceFilter;
  tempo?: TempoFilter;
  mood?: string;
  added?: AddedFilter;
  category?: string;
  key?: string;
};

function normalizeText(value: string) {
  return value.trim().toLowerCase();
}

function getPriceRange(price?: PriceFilter): {
  min_price?: number;
  max_price?: number;
} {
  switch (price) {
    case "under-30":
      return {
        max_price: 30,
      };

    case "30-50":
      return {
        min_price: 30,
        max_price: 50,
      };

    case "50-plus":
      return {
        min_price: 50,
      };

    default:
      return {};
  }
}

function getBpmRange(tempo?: TempoFilter): {
  bpm_min?: number;
  bpm_max?: number;
} {
  switch (tempo) {
    case "under-120":
      return {
        bpm_max: 120,
      };

    case "120-140":
      return {
        bpm_min: 120,
        bpm_max: 140,
      };

    case "140-plus":
      return {
        bpm_min: 140,
      };

    default:
      return {};
  }
}

function getApiSort(filters: ExtendedFilters): BeatsQueryParams["sort"] {
  const sortValue = filters.added ?? filters.sort;

  switch (sortValue) {
    case "price-low":
      return "price_asc";

    case "price-high":
      return "price_desc";

    case "newest":
      return "newest";

    case "oldest":
    default:
      return "newest";
  }
}

function toApiGenre(genre?: string) {
  if (!genre) return undefined;

  const map: Record<string, string> = {
    trap: "Trap",
    drill: "Drill",
    afrobeat: "Afrobeat",
    "hip-hop": "Hip-Hop",
    hiphop: "Hip-Hop",
    "r&b": "R&B",
    rnb: "R&B",
    dancehall: "Dancehall",
  };

  return map[normalizeText(genre)] ?? genre;
}

function toApiMood(mood?: string) {
  if (!mood) return undefined;

  const map: Record<string, string> = {
    dark: "Dark",
    melodic: "Melodic",
    aggressive: "Aggressive",
    chill: "Chill",
    emotional: "Emotional",
  };

  return map[normalizeText(mood)] ?? mood;
}

function buildApiParams(query: string, filters: Filters): BeatsQueryParams {
  const apiFilters = filters as ExtendedFilters;
  const priceRange = getPriceRange(apiFilters.price);
  const bpmRange = getBpmRange(apiFilters.tempo);

  return {
    page: 1,
    limit: API_FETCH_LIMIT,

    search: query.trim() || undefined,
    category: apiFilters.category || undefined,
    genre: toApiGenre(apiFilters.genre),
    mood: toApiMood(apiFilters.mood),
    key: apiFilters.key || undefined,

    sort: getApiSort(apiFilters),

    min_price: priceRange.min_price,
    max_price: priceRange.max_price,

    bpm_min: bpmRange.bpm_min,
    bpm_max: bpmRange.bpm_max,
  };
}

function matchesSearch(beat: Beat, query: string) {
  const cleanQuery = normalizeText(query);

  if (!cleanQuery) return true;

  return [
    beat.title,
    beat.description,
    beat.genre,
    beat.mood,
    beat.category,
    beat.key,
  ]
    .join(" ")
    .toLowerCase()
    .includes(cleanQuery);
}

function matchesGenre(beat: Beat, genre?: string) {
  if (!genre) return true;

  const cleanGenre = normalizeText(genre);
  const beatGenre = normalizeText(beat.genre);
  const beatCategory = normalizeText(beat.category);

  return beatGenre.includes(cleanGenre) || beatCategory.includes(cleanGenre);
}

function matchesMood(beat: Beat, mood?: string) {
  if (!mood) return true;

  return normalizeText(beat.mood).includes(normalizeText(mood));
}

function matchesCategory(beat: Beat, category?: string) {
  if (!category) return true;

  return normalizeText(beat.category).includes(normalizeText(category));
}

function matchesKey(beat: Beat, musicalKey?: string) {
  if (!musicalKey) return true;

  return normalizeText(beat.key) === normalizeText(musicalKey);
}

function matchesPrice(beat: Beat, price?: PriceFilter) {
  const range = getPriceRange(price);

  const matchesMin =
    range.min_price === undefined || beat.price >= range.min_price;

  const matchesMax =
    range.max_price === undefined || beat.price <= range.max_price;

  return matchesMin && matchesMax;
}

function matchesTempo(beat: Beat, tempo?: TempoFilter) {
  const range = getBpmRange(tempo);

  const matchesMin = range.bpm_min === undefined || beat.bpm >= range.bpm_min;
  const matchesMax = range.bpm_max === undefined || beat.bpm <= range.bpm_max;

  return matchesMin && matchesMax;
}

function sortBeats(beats: Beat[], filters: ExtendedFilters) {
  const sorted = [...beats];
  const sortValue = filters.added ?? filters.sort;

  switch (sortValue) {
    case "oldest":
      return sorted.sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    case "price-low":
      return sorted.sort((a, b) => a.price - b.price);

    case "price-high":
      return sorted.sort((a, b) => b.price - a.price);

    case "newest":
    default:
      return sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
  }
}

function applyClientSideSafetyFilters(
  results: Beat[],
  query: string,
  filters: Filters
) {
  const safeFilters = filters as ExtendedFilters;

  const filtered = results.filter((beat) => {
    return (
      matchesSearch(beat, query) &&
      matchesGenre(beat, safeFilters.genre) &&
      matchesMood(beat, safeFilters.mood) &&
      matchesCategory(beat, safeFilters.category) &&
      matchesKey(beat, safeFilters.key) &&
      matchesPrice(beat, safeFilters.price) &&
      matchesTempo(beat, safeFilters.tempo)
    );
  });

  return sortBeats(filtered, safeFilters);
}

function BeatCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-(--radius-4) border border-border bg-card/70">
      <div className="aspect-[1.06/1] animate-pulse bg-muted/70" />

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          </div>

          <div className="h-4 w-12 shrink-0 animate-pulse rounded bg-muted" />
        </div>

        <div className="h-9 w-full animate-pulse rounded-(--radius-3) bg-muted/80" />
      </div>
    </div>
  );
}

function BeatsGridSkeleton() {
  return (
    <>
      <div className="grid grid-cols-2 gap-6 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <BeatCardSkeleton key={index} />
        ))}
      </div>

      <div className="hidden grid-cols-2 gap-6 md:grid lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <BeatCardSkeleton key={index} />
        ))}
      </div>
    </>
  );
}

export function BeatsStoreContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const t = useTranslations("BeatsStore");

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleMobileCount, setVisibleMobileCount] =
    useState(MOBILE_LOAD_SIZE);

  const [beats, setBeats] = useState<Beat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalBeats, setTotalBeats] = useState(0);

  const parsed = useMemo(
    () => filtersFromSearchParams(new URLSearchParams(searchParams.toString())),
    [searchParams]
  );

  const query = parsed.query;
  const filters = parsed.filters;

  useEffect(() => {
    let isMounted = true;

    const fetchBeats = async () => {
      try {
        setIsLoading(true);

        const result = await getBeats(buildApiParams(query, filters));

        if (!isMounted) return;

        const safeResults = applyClientSideSafetyFilters(
          result.beats,
          query,
          filters
        );

        setBeats(safeResults);
        setTotalBeats(safeResults.length);

        trackEvent("view_item_list", {
          item_list_name: "beats_store",
          result_count: safeResults.length,
          has_search: Boolean(query.trim()),
          genre: filters.genre,
          mood: filters.mood,
          sort: filters.sort,
          items: safeResults.slice(0, 20).map((beat, index) => ({
            item_id: beat.id,
            item_name: beat.title,
            item_category: beat.genre,
            item_category2: beat.mood,
            price: beat.price,
            index,
          })),
        });

        if (query.trim()) {
          trackEvent("search", {
            result_count: safeResults.length,
            zero_results: safeResults.length === 0,
          });
        }
      } catch (error: unknown) {
        console.error("Failed to fetch beats:", error);

        if (!isMounted) return;

        setBeats([]);
        setTotalBeats(0);
      } finally {
        if (!isMounted) return;

        setIsLoading(false);
      }
    };

    fetchBeats();

    return () => {
      isMounted = false;
    };
  }, [query, filters]);

  const totalPages = Math.max(1, Math.ceil(beats.length / DESKTOP_PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (safeCurrentPage - 1) * DESKTOP_PAGE_SIZE;
    return beats.slice(start, start + DESKTOP_PAGE_SIZE);
  }, [beats, safeCurrentPage]);

  const mobileVisibleResults = useMemo(() => {
    return beats.slice(0, visibleMobileCount);
  }, [beats, visibleMobileCount]);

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
    syncUrl(value.trim(), filters);
  };

  const handleFiltersChange = (nextFilters: Filters) => {
    const analyticsFilters = nextFilters as ExtendedFilters;

    resetPageViews();
    trackEvent("filter_beats", {
      genre: analyticsFilters.genre,
      mood: analyticsFilters.mood,
      category: analyticsFilters.category,
      key: analyticsFilters.key,
      price: analyticsFilters.price,
      tempo: analyticsFilters.tempo,
      sort: analyticsFilters.added ?? analyticsFilters.sort,
    });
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

  const hasMoreMobileResults = mobileVisibleResults.length < beats.length;

  const shouldShowNoResults =
    !isLoading && beats.length === 0 && hasActiveFilters;

  const shouldShowEmptyStore =
    !isLoading && beats.length === 0 && !hasActiveFilters;

  return (
    <Container size="wide" className="py-10">
      <section className="relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="absolute inset-0">
          <Image
            src="/essentials/beats-hero-bg.jpg"
            alt={t("heroImageAlt")}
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
            {t("heroTitle")}
          </h1>

          <p className="mt-3 max-w-2xl text-sm text-white/80 md:text-base">
            {t("heroDescription")}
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
            <span>{t("filters")}</span>
          </button>
        </div>
      </div>

      <div className="mt-10">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-primary/80">
              {t("allBeats")}
            </p>

            <h2 className="mt-2 font-heading text-2xl font-semibold text-foreground md:text-3xl">
              {t("browseBeats")}
            </h2>
          </div>

          <div className="rounded-full border border-border bg-card px-4 py-2 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {isLoading ? "..." : totalBeats}
            </span>{" "}
            {t("beatCount", { count: totalBeats })}
          </div>
        </div>

        {isLoading ? (
          <BeatsGridSkeleton />
        ) : shouldShowNoResults ? (
          <NoResults onClear={clearFilters} />
        ) : shouldShowEmptyStore ? (
          <div className="overflow-hidden rounded-(--radius-4) border border-border bg-card/60">
            <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
              <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-background">
                <span className="text-2xl">🎧</span>
              </div>

              <h3 className="text-2xl font-semibold text-foreground">
                {t("emptyTitle")}
              </h3>

              <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
               {t("emptyDescription")}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-8 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {t("refreshPage")}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-6 md:hidden">
              {mobileVisibleResults.map((beat) => (
                <BeatCard
                  key={beat.id}
                  id={beat.id}
                  slug={beat.slug}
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
                  slug={beat.slug}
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
                  {t("loadMore")}
                </button>
              </div>
            )}

            <div className="mt-10 hidden md:block">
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
