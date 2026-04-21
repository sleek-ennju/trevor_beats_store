export type Filters = {
  genre?: string;
  category?: string;
  price?: string;
  tempo?: string;
  mood?: string;
  sort?: string;
};

export type SearchHistoryItem = {
  value: string;
  timestamp: number;
};