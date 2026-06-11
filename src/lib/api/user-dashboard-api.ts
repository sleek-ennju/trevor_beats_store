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
  cover_image: string;
  licensed_files: {
    mp3_url?: string;
    wav_url?: string;
    stems_url?: string;
  };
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

export async function downloadUserPurchasedBeatFile(
  token: string,
  licenseUuid: string
) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("API base URL is missing");
  }

  const response = await fetch(
    `${baseUrl}/user/licenses/${licenseUuid}/download`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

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

type PurchasedBeatDownloadType = "mp3" | "wav" | "zip";

async function downloadUserPurchasedLicenseAsset(
  token: string,
  licenseUuid: string,
  type: PurchasedBeatDownloadType
) {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new Error("API base URL is missing");
  }

  const response = await fetch(
    `${baseUrl}/user/licenses/${licenseUuid}/download/${type}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (!response.ok) {
    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      const errorData = await response.json();

      const message =
        errorData?.data?.message ||
        errorData?.message ||
        errorData?.data?.error ||
        errorData?.error ||
        "Could not download file";

      throw new Error(message);
    }

    throw new Error("Could not download file");
  }

  return response.blob();
}

export async function downloadUserPurchasedMp3File(
  token: string,
  licenseUuid: string
) {
  return downloadUserPurchasedLicenseAsset(token, licenseUuid, "mp3");
}

export async function downloadUserPurchasedWavFile(
  token: string,
  licenseUuid: string
) {
  return downloadUserPurchasedLicenseAsset(token, licenseUuid, "wav");
}

export async function downloadUserPurchasedStemsZipFile(
  token: string,
  licenseUuid: string
) {
  return downloadUserPurchasedLicenseAsset(token, licenseUuid, "zip");
}