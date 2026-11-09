import "server-only";

import { unstable_cache } from "next/cache";

import { catalogueCreditOverrides } from "./catalogue-overrides";

const SPOTIFY_ACCOUNTS_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_API_URL = "https://api.spotify.com/v1";
const CATALOGUE_REVALIDATE_SECONDS = 60 * 60;

type SpotifyImage = {
  url: string;
  height: number | null;
  width: number | null;
};

type SpotifyTrack = {
  id: string | null;
  name: string;
  duration_ms: number;
  explicit: boolean;
  uri: string;
  external_urls: { spotify: string };
  artists: Array<{
    id: string | null;
    name: string;
    external_urls: { spotify: string };
  }>;
  album: {
    id: string;
    name: string;
    release_date: string;
    images: SpotifyImage[];
    external_urls: { spotify: string };
  };
};

type SpotifyPlaylistItemsResponse = {
  items: Array<{
    added_at: string | null;
    is_local: boolean;
    item: SpotifyTrack | null;
  }>;
  next: string | null;
};

export type CatalogueTrack = {
  id: string;
  index: number;
  title: string;
  artists: string[];
  artistLabel: string;
  album: string;
  artworkUrl: string | null;
  releaseDate: string;
  releaseYear: string;
  durationMs: number;
  explicit: boolean;
  spotifyUrl: string;
  spotifyUri: string;
  addedAt: string | null;
  roles: string[];
  featured: boolean;
  priority: number;
  achievement?: string;
  behindTheRecord?: string;
  collaborators?: string[];
};

export type SpotifyCatalogue = {
  status: "ready" | "unconfigured" | "unavailable";
  playlistId: string | null;
  playlistUrl: string | null;
  tracks: CatalogueTrack[];
};

function getSpotifyConfig() {
  return {
    clientId: process.env.SPOTIFY_CLIENT_ID,
    clientSecret: process.env.SPOTIFY_CLIENT_SECRET,
    refreshToken: process.env.SPOTIFY_REFRESH_TOKEN,
    playlistId: process.env.SPOTIFY_PLAYLIST_ID,
  };
}

async function getAccessToken() {
  const { clientId, clientSecret, refreshToken } = getSpotifyConfig();

  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("Spotify owner authorization is not configured");
  }

  const response = await fetch(SPOTIFY_ACCOUNTS_URL, {
    method: "POST",
    cache: "no-store",
    headers: {
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error(`Spotify token refresh failed with ${response.status}`);
  }

  const payload = (await response.json()) as { access_token?: string };

  if (!payload.access_token) {
    throw new Error("Spotify did not return an access token");
  }

  return payload.access_token;
}

async function fetchPlaylistItems(
  playlistId: string,
  accessToken: string
) {
  const items: SpotifyPlaylistItemsResponse["items"] = [];
  let nextUrl: string | null = `${SPOTIFY_API_URL}/playlists/${playlistId}/items?limit=50&market=GB`;

  while (nextUrl) {
    const response = await fetch(nextUrl, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new Error(`Spotify playlist request failed with ${response.status}`);
    }

    const page = (await response.json()) as SpotifyPlaylistItemsResponse;
    items.push(...page.items);
    nextUrl = page.next;
  }

  return items;
}

function normalizeTracks(
  playlistItems: SpotifyPlaylistItemsResponse["items"]
): CatalogueTrack[] {
  return playlistItems.flatMap((playlistItem, itemIndex) => {
    const track = playlistItem.item;

    if (!track?.id || playlistItem.is_local) {
      return [];
    }

    const override = catalogueCreditOverrides[track.id] ?? {};
    const artwork = track.album.images.find((image) => image.url);

    return [
      {
        id: track.id,
        index: itemIndex + 1,
        title: track.name,
        artists: track.artists.map((artist) => artist.name),
        artistLabel: track.artists.map((artist) => artist.name).join(", "),
        album: track.album.name,
        artworkUrl: artwork?.url ?? null,
        releaseDate: track.album.release_date,
        releaseYear: track.album.release_date.slice(0, 4),
        durationMs: track.duration_ms,
        explicit: track.explicit,
        spotifyUrl: track.external_urls.spotify,
        spotifyUri: track.uri,
        addedAt: playlistItem.added_at,
        roles: override.roles ?? [],
        featured: override.featured ?? itemIndex < 4,
        priority: override.priority ?? itemIndex,
        achievement: override.achievement,
        behindTheRecord: override.behindTheRecord,
        collaborators: override.collaborators,
      },
    ];
  });
}

async function fetchSpotifyCatalogue(): Promise<SpotifyCatalogue> {
  const { playlistId } = getSpotifyConfig();

  if (!playlistId) {
    throw new Error("Spotify playlist is not configured");
  }

  const playlistUrl = `https://open.spotify.com/playlist/${playlistId}`;
  const accessToken = await getAccessToken();
  const playlistItems = await fetchPlaylistItems(playlistId, accessToken);

  return {
    status: "ready",
    playlistId,
    playlistUrl,
    tracks: normalizeTracks(playlistItems),
  };
}

const getCachedSpotifyCatalogue = unstable_cache(
  fetchSpotifyCatalogue,
  ["spotify-producer-catalogue-v2"],
  {
    revalidate: CATALOGUE_REVALIDATE_SECONDS,
    tags: ["spotify-producer-catalogue"],
  }
);

export async function getSpotifyCatalogue(): Promise<SpotifyCatalogue> {
  const { clientId, clientSecret, playlistId, refreshToken } = getSpotifyConfig();
  const playlistUrl = playlistId
    ? `https://open.spotify.com/playlist/${playlistId}`
    : null;

  if (!playlistId || !clientId || !clientSecret || !refreshToken) {
    return {
      status: "unconfigured",
      playlistId: playlistId ?? null,
      playlistUrl,
      tracks: [],
    };
  }

  try {
    return await getCachedSpotifyCatalogue();
  } catch (error) {
    // Keep transient Spotify failures retryable instead of caching the empty state.
    console.error("Unable to load the Spotify catalogue", error);

    return {
      status: "unavailable",
      playlistId,
      playlistUrl,
      tracks: [],
    };
  }
}
