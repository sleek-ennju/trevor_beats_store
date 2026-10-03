export type SortOption = "newest" | "oldest" | "price-low" | "price-high";

export type GenreFilter =
  | "trap"
  | "drill"
  | "afrobeat"
  | "hip-hop"
  | "rnb"
  | "dancehall";

export type MoodFilter =
  | "dark"
  | "melodic"
  | "aggressive"
  | "chill"
  | "emotional";

export type TempoFilter =
  | "under-120"
  | "120-140"
  | "140-plus";

export type PriceFilter =
  | "under-30"
  | "30-50"
  | "50-plus";

export type Filters = {
  genre?: GenreFilter;
  price?: PriceFilter;
  tempo?: TempoFilter;
  mood?: MoodFilter;
  sort?: SortOption;
};

export type SearchHistoryItem = {
  value: string;
  timestamp: number;
};
