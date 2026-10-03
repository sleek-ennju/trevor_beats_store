import type {
  Filters,
  GenreFilter,
  MoodFilter,
  PriceFilter,
  SortOption,
  TempoFilter,
} from "@/types/search";

type FilterValue = string | undefined;

function isGenreFilter(value: FilterValue): value is GenreFilter {
  return ["trap", "drill", "afrobeat", "hip-hop", "rnb", "dancehall"].includes(
    value ?? ""
  );
}

function isMoodFilter(value: FilterValue): value is MoodFilter {
  return ["dark", "melodic", "aggressive", "chill", "emotional"].includes(
    value ?? ""
  );
}

function isTempoFilter(value: FilterValue): value is TempoFilter {
  return ["under-120", "120-140", "140-plus"].includes(value ?? "");
}

function isPriceFilter(value: FilterValue): value is PriceFilter {
  return ["under-30", "30-50", "50-plus"].includes(value ?? "");
}

function isSortOption(value: FilterValue): value is SortOption {
  return ["newest", "oldest", "price-low", "price-high"].includes(value ?? "");
}

export function filtersFromSearchParams(
  searchParams: URLSearchParams
): {
  query: string;
  filters: Filters;
} {
  const query = searchParams.get("q")?.trim() ?? "";

  const requestedGenre = searchParams.get("genre") ?? undefined;
  const genre = requestedGenre === "afro" ? "afrobeat" : requestedGenre;
  const mood = searchParams.get("mood") ?? undefined;
  const tempo = searchParams.get("tempo") ?? undefined;
  const price = searchParams.get("price") ?? undefined;
  const sort = searchParams.get("sort") ?? undefined;

  const filters: Filters = {};

  if (isGenreFilter(genre)) filters.genre = genre;
  if (isMoodFilter(mood)) filters.mood = mood;
  if (isTempoFilter(tempo)) filters.tempo = tempo;
  if (isPriceFilter(price)) filters.price = price;
  if (isSortOption(sort)) filters.sort = sort;

  return { query, filters };
}

export function buildBeatsSearchParams(
  query: string,
  filters: Filters
): URLSearchParams {
  const params = new URLSearchParams();

  const trimmedQuery = query.trim();
  if (trimmedQuery) {
    params.set("q", trimmedQuery);
  }

  if (filters.genre) params.set("genre", filters.genre);
  if (filters.mood) params.set("mood", filters.mood);
  if (filters.tempo) params.set("tempo", filters.tempo);
  if (filters.price) params.set("price", filters.price);
  if (filters.sort) params.set("sort", filters.sort);

  return params;
}
