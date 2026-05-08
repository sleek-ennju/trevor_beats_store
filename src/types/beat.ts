export type BeatLicense = {
  id: string;
  price: number;
  salePrice: number | null;
  maxStreams: number | null;
  displayName: string;
  licenseTier: string;
  maxDownloads: number | null;
  commercialUse: boolean;
  exclusiveRights: boolean;
  creditRequired?: boolean;
  physicalCopies?: number | null;
  tvSyncAllowed?: boolean;
  filmSyncAllowed?: boolean;
  maxRadioStations?: number | null;
};

export type Beat = {
  id: string;
  slug: string;
  title: string;
  price: number;
  bpm: number;
  key: string;
  image: string;
  audioUrl: string;
  genre: string;
  mood: string;
  category: string;
  description: string;
  duration: string;
  likes: number;
  plays: number;
  isFeatured: boolean;
  createdAt: string;
  licenses: BeatLicense[];
};