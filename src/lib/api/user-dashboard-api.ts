import { apiClient } from "@/lib/api/api-client";

export type UserLicenseStats = {
  total_licenses: number;
  active_licenses: number;
  expired_licenses: number;
  total_downloads: number;
};

export type GetUserLicenseStatsData = {
  success: boolean;
  data: UserLicenseStats;
};

export type UserLicenseRecord = {
  license: {
    uuid: string;
    key: string;
    purchase_date: string;
    expires_at: string | null;
    is_active: boolean;
    download_count: number;
    last_downloaded_at: string | null;
    streams_used: number;
    max_downloads: number | null;
    max_streams: number | null;
    commercial_use: boolean;
    exclusive_rights: boolean;
    physical_copies: boolean;
    film_sync_allowed: boolean;
    tv_sync_allowed: boolean;
    max_radio_stations: number;
    days_remaining: number | null;
  };
  license_tier: {
    uuid: string;
    name: string;
    display_name: string;
    description: string;
  };
  beat: {
    uuid: string;
    title: string;
    description: string;
    category: string;
    genre: string;
    mood: string;
    key_signature: string;
    bpm: number;
    duration: string;
    preview_url: string;
    wav_url: string;
    cover_image: string;
  };
  purchase: {
    amount: number;
    currency: string;
    order_reference: string;
    order_number: string;
    total_amount: number;
    order_date: string;
  };
  seller: {
    uuid: string;
    name: string;
    email: string;
  };
};

export type UserLicensesPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type GetUserBeatLicensesParams = {
  page?: number;
  limit?: number;
};

export type GetUserBeatLicensesData = {
  success: boolean;
  data: UserLicenseRecord[];
  pagination: UserLicensesPagination;
};

export type GetRecentUserLicensesData = {
  success: boolean;
  data: Array<{
    uuid: string;
    license_key: string;
    beat_title: string;
    beat_image: string;
    license_tier: string;
    license_display: string;
    purchase_date: string;
    is_active: boolean;
    download_count: number;
  }>;
};

export type GetSingleUserLicenseData = {
  success: boolean;
  data: UserLicenseRecord;
};

export type DownloadUserBeatData = {
  success: boolean;
  message: string;
  data: {
    download_url: string;
    beat_title: string;
    license_key: string;
  };
};

function buildUserLicensesQuery(params: GetUserBeatLicensesParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getUserLicenseStats(token: string) {
  return apiClient<GetUserLicenseStatsData>("/user/licenses/stats", {
    method: "GET",
    token,
  });
}

export async function getRecentUserLicenses(token: string) {
  return apiClient<GetRecentUserLicensesData>("/user/licenses/recent", {
    method: "GET",
    token,
  });
}

export async function getUserBeatLicenses(
  token: string,
  params: GetUserBeatLicensesParams = {}
) {
  return apiClient<GetUserBeatLicensesData>(
    `/user/licenses${buildUserLicensesQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

export async function getSingleUserLicense(
  token: string,
  licenseUuid: string
) {
  return apiClient<GetSingleUserLicenseData>(
    `/user/licenses/${licenseUuid}`,
    {
      method: "GET",
      token,
    }
  );
}

export async function downloadUserPurchasedBeat(
  token: string,
  licenseUuid: string
) {
  return apiClient<DownloadUserBeatData>(
    `/user/licenses/${licenseUuid}/download`,
    {
      method: "POST",
      token,
    }
  );
}