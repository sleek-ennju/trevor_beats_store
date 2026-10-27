import { apiClient } from "@/lib/api/api-client";
import { cache } from "react";
import type { Beat, BeatLicense } from "@/types/beat";

type BackendLicense = {
  uuid?: string;
  price: number | string;
  sale_price?: number | string | null;
  max_streams: number | string | null;
  display_name: string;
  license_tier: string;
  max_downloads: number | string | null;
  commercial_use: 0 | 1 | "0" | "1";
  exclusive_rights: 0 | 1 | "0" | "1";
  credit_required?: 0 | 1 | "0" | "1";
  physical_copies?: number | string | null;
  tv_sync_allowed?: 0 | 1 | "0" | "1";
  film_sync_allowed?: 0 | 1 | "0" | "1";
  max_radio_stations?: number | string | null;
};

type BackendBeat = {
  uuid: string;
  seller_uuid?: string;
  title: string;
  slug: string;
  category: string;
  brand: string;
  description: string;
  tempo_bpm: number | string;
  beat_likes?: number | string;
  beat_like?: number | string;
  beat_play?: number | string;
  beat_plays?: number | string;
  key_signature: string;
  duration: string;
  genre: string;
  mood: string;
  audio_preview_url: string;
  cover_image_url: string;
  is_active: 0 | 1 | "0" | "1";
  view_count: number | string;
  featured_order: number | string;
  is_featured: 0 | 1 | "0" | "1";
  status: string;
  created_at: string;
  updated_at: string;
  min_price?: number | string;
  licenses: BackendLicense[];
};

type BeatsPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

type BeatsApiData = {
  success: boolean;
  beats: BackendBeat[];
  pagination: BeatsPagination;
};

type SingleBeatApiData = {
  success: boolean;
  beat: BackendBeat;
};

type RecordBeatPlayData = {
  success: boolean;
  message: string;
  played: boolean;
  response: boolean;
};

type RecordBeatLikeData = {
  success: boolean;
  message: string;
  liked: boolean;
  response: boolean;
};

export type BeatsQueryParams = {
  search?: string;
  category?: string;
  genre?: string;
  mood?: string;
  key?: string;
  sort?: "price_asc" | "price_desc" | "newest" | "name_asc" | "name_desc";
  page?: number;
  limit?: number;
  min_price?: number;
  max_price?: number;
  bpm_min?: number;
  bpm_max?: number;
};

export type BeatsApiResult = {
  beats: Beat[];
  pagination: BeatsPagination;
};

function toNumber(value: number | string | null | undefined, fallback = 0) {
  if (value === null || value === undefined || value === "") return fallback;

  const parsed = Number(value);

  return Number.isNaN(parsed) ? fallback : parsed;
}

function toBoolean(value: 0 | 1 | "0" | "1" | undefined) {
  return value === 1 || value === "1";
}

function normalizeLicense(license: BackendLicense): BeatLicense {
  return {
    id: license.uuid ?? license.license_tier,
    price: toNumber(license.price),
    salePrice:
      license.sale_price === undefined || license.sale_price === null
        ? null
        : toNumber(license.sale_price),
    maxStreams:
      license.max_streams === null ? null : toNumber(license.max_streams),
    displayName: license.display_name,
    licenseTier: license.license_tier,
    maxDownloads:
      license.max_downloads === null ? null : toNumber(license.max_downloads),
    commercialUse: toBoolean(license.commercial_use),
    exclusiveRights: toBoolean(license.exclusive_rights),
    creditRequired:
      license.credit_required === undefined
        ? undefined
        : toBoolean(license.credit_required),
    physicalCopies:
      license.physical_copies === undefined || license.physical_copies === null
        ? null
        : toNumber(license.physical_copies),
    tvSyncAllowed:
      license.tv_sync_allowed === undefined
        ? undefined
        : toBoolean(license.tv_sync_allowed),
    filmSyncAllowed:
      license.film_sync_allowed === undefined
        ? undefined
        : toBoolean(license.film_sync_allowed),
    maxRadioStations:
      license.max_radio_stations === undefined ||
      license.max_radio_stations === null
        ? null
        : toNumber(license.max_radio_stations),
  };
}

function getBeatMinPrice(beat: BackendBeat): number {
  if (beat.min_price !== undefined) {
    return toNumber(beat.min_price);
  }

  const prices = beat.licenses.map((license) =>
    license.sale_price !== undefined && license.sale_price !== null
      ? toNumber(license.sale_price)
      : toNumber(license.price)
  );

  return prices.length ? Math.min(...prices) : 0;
}

export function normalizeBeat(beat: BackendBeat): Beat {
  return {
    id: beat.uuid,
    slug: beat.slug,
    title: beat.title,
    price: getBeatMinPrice(beat),
    bpm: toNumber(beat.tempo_bpm),
    key: beat.key_signature,
    image: beat.cover_image_url,
    audioUrl: beat.audio_preview_url,
    genre: beat.genre,
    mood: beat.mood,
    category: beat.category,
    description: beat.description,
    duration: beat.duration,
    likes: toNumber(beat.beat_likes ?? beat.beat_like),
    plays: toNumber(beat.beat_plays ?? beat.beat_play),
    isFeatured: toBoolean(beat.is_featured),
    createdAt: beat.created_at,
    licenses: beat.licenses.map(normalizeLicense),
  };
}

function buildQueryString(params: BeatsQueryParams) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    searchParams.set(key, String(value));
  });

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getBeats(
  params: BeatsQueryParams = {},
  options: { revalidate?: number | false } = {}
): Promise<BeatsApiResult> {
  const queryString = buildQueryString(params);

  const response = await apiClient<BeatsApiData>(`/beats/all${queryString}`, {
    method: "GET",
    ...(options.revalidate === undefined
      ? {}
      : { next: { revalidate: options.revalidate } }),
  });

  return {
    beats: response.data.beats.map(normalizeBeat),
    pagination: response.data.pagination,
  };
}

/**
 * The landing-page hero and featured grid consume the same catalogue snapshot.
 * Reusing one revalidated request removes duplicate backend work and permits ISR.
 */
export const getHomepageBeats = cache(async (): Promise<Beat[]> => {
  const result = await getBeats(
    {
      page: 1,
      limit: 100,
      sort: "newest",
    },
    { revalidate: 300 }
  );

  return result.beats;
});

export async function getBeatBySlugFromApi(slug: string): Promise<Beat> {
  const response = await apiClient<SingleBeatApiData>(
    `/single/beat/${encodeURIComponent(slug)}`,
    {
      method: "GET",
    }
  );

  return normalizeBeat(response.data.beat);
}

export async function getFeaturedBeatsFromApi(limit = 4): Promise<Beat[]> {
  const beats = await getHomepageBeats();

  return beats.filter((beat) => beat.isFeatured).slice(0, limit);
}

export async function getRelatedBeatsFromApi({
  currentBeat,
  limit = 4,
}: {
  currentBeat: Beat;
  limit?: number;
}): Promise<Beat[]> {
  const result = await getBeats({
    page: 1,
    limit: 100,
    sort: "newest",
  });

  return result.beats
    .filter((beat) => beat.slug !== currentBeat.slug)
    .map((beat) => {
      let score = 0;

      if (beat.genre === currentBeat.genre) score += 5;
      if (beat.mood === currentBeat.mood) score += 3;

      const bpmDifference = Math.abs(beat.bpm - currentBeat.bpm);

      if (bpmDifference <= 5) score += 3;
      else if (bpmDifference <= 10) score += 2;
      else if (bpmDifference <= 20) score += 1;

      return { beat, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;

      return (
        new Date(b.beat.createdAt).getTime() -
        new Date(a.beat.createdAt).getTime()
      );
    })
    .map((item) => item.beat)
    .slice(0, limit);
}

export async function recordBeatPlay(uuid: string) {
  try {
    await apiClient<RecordBeatPlayData>(`/beat/play/${uuid}`, {
      method: "POST",
    });
  } catch {
    // Play tracking should not break audio playback.
  }
}

export async function recordBeatLike(uuid: string) {
  return apiClient<RecordBeatLikeData>(`/beat/likes/${uuid}`, {
    method: "POST",
  });
}

export async function downloadFreeMp3Beat(token: string, beatUuid: string) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("API base URL is missing");
  }

  const response = await fetch(`${baseUrl}/preview/${beatUuid}/download/mp3`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "audio/mpeg",
    },
  });

  if (!response.ok) {
    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      const errorData = await response.json();

      const message =
        errorData?.data?.message ||
        errorData?.message ||
        errorData?.data?.error ||
        errorData?.error ||
        "Could not download beat";

      throw new Error(message);
    }

    throw new Error("Could not download beat");
  }

  return response.blob();
}
