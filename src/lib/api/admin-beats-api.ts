import { apiClient } from "@/lib/api/api-client";

// Admin get all beats
export type AdminBeatStatus = "active" | "inactive" | "draft" | string;

export type AdminBeat = {
  uuid: string;
  title: string;
  description: string;
  category: string;
  genre: string;
  mood: string;
  key_signature: string;
  bpm: number;
  audio_preview_url: string;
  audio_file_url?: string;
  wave_file_url: string;
  stems_file_url?: string;
  cover_image_url: string;
  duration: string;
  view_count: number;
  is_featured: 0 | 1;
  featured_order: number;
  status: AdminBeatStatus;
  created_at: string;
  updated_at: string;
  min_price: string;
  license_count: number;
  likes_count: number;
  plays_count: number;
  total_sold: number;
};

export type AdminBeatsPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type GetAdminBeatsParams = {
  page?: number;
  limit?: number;
  status?: string;
  genre?: string;
  category?: string;
  search?: string;
  isfeatured?: string;
};

export type GetAdminBeatsData = {
  success: boolean;
  data: AdminBeat[];
  pagination: AdminBeatsPagination;
};

function buildAdminBeatsQuery(params: GetAdminBeatsParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.status) searchParams.set("status", params.status);
  if (params.genre) searchParams.set("genre", params.genre);
  if (params.category) searchParams.set("category", params.category);
  if (params.search) searchParams.set("search", params.search);
  if (params.isfeatured) {
    searchParams.set("isfeatured", params.isfeatured);
  }

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminBeats(
  token: string,
  params: GetAdminBeatsParams = {}
) {
  return apiClient<GetAdminBeatsData>(
    `/admin/beats${buildAdminBeatsQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

// Admin beat stats
export type AdminBeatStatsData = {
  success: boolean;
  data: {
    beats: {
      total: number;
      active: number;
      inactive: number;
      deactivated: number;
      total_views: number;
    };
    licenses: {
      total: number;
      active: number;
      price_range: {
        min: number;
        max: number;
        avg: number;
      };
    };
    sales: {
      total_licenses_sold: number;
      total_revenue: number;
    };
    engagement: {
      total_likes: number;
      total_plays: number;
    };
    categories: {
      total_categories: number;
      total_genres: number;
    };
  };
};

export async function getAdminBeatStats(token: string) {
  return apiClient<AdminBeatStatsData>("/admin/beats/stats", {
    method: "GET",
    token,
  });
}


// Admin single beat
export type AdminBeatLicense = {
  uuid: string;
  price: number;
  max_streams: number | null;
  display_name: string;
  is_available: 0 | 1;
  license_tier: "basic" | "standard" | "unlimited" | "exclusive" | string;
  max_downloads: number | null;
  commercial_use: 0 | 1;
  exclusive_rights: 0 | 1;
  license_tier_uuid: string;
};

export type AdminSingleBeat = AdminBeat & {
  licenses: AdminBeatLicense[];
  user_comments: unknown[];
  available_license_count: number;
  comment_count: number;
};

export type GetAdminSingleBeatData = {
  success: boolean;
  data: AdminSingleBeat;
};

export async function getAdminSingleBeat(token: string, beatUuid: string) {
  return apiClient<GetAdminSingleBeatData>(`/admin/beats/${beatUuid}`, {
    method: "GET",
    token,
  });
}

// featured beat
export type UpdateFeaturedPayload = {
  is_featured: boolean;
};

export type UpdateFeaturedResponse = {
  success: boolean;
  message: string;
};

export async function updateBeatFeaturedStatus(
  token: string,
  beatUuid: string,
  payload: UpdateFeaturedPayload
) {
  return apiClient<UpdateFeaturedResponse>(
    `/admin/beats/${beatUuid}/featured`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }
  );
}

// Update beat status (active, inactive, draft)
export type UpdateBeatStatusPayload = {
  status: "active" | "inactive" | "deactivate";
};

export type UpdateBeatStatusResponse = {
  success: boolean;
  message: string;
  data: {
    old_status: string;
    new_status: string;
  };
};

export async function updateBeatStatus(
  token: string,
  beatUuid: string,
  payload: UpdateBeatStatusPayload
) {
  return apiClient<UpdateBeatStatusResponse>(
    `/admin/beats/${beatUuid}/status`,
    {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }
  );
}

// Delete beat
export type DeleteBeatResponse = {
  success: boolean;
  message: string;
};

export async function deleteBeat(
  token: string,
  beatUuid: string
) {
  return apiClient<DeleteBeatResponse>(
    `/admin/beats/${beatUuid}`,
    {
      method: "DELETE",
      token,
    }
  );
}

// Upload new beat
export type CreateBeatPayload = {
  title: string;
  description: string;
  category: string;
  genre: string;
  mood: string;
  key_signature: string;
  bpm: string;
  duration: string;
  status: "active" | "inactive" | "deactivate";

  licenses: {
    basic: string;
    standard: string;
    unlimited: string;
    exclusive: string;
  };

  audio_preview: string;
  audio_file: string;
  wave_file: string;
  stem_file: string;
  cover_image: File;
};

export type CreateBeatResponse = {
  success: boolean;
  message: string;
  data: {
    uuid: string;
  };
};

export async function createAdminBeat(
  token: string,
  payload: CreateBeatPayload
) {
  const formData = new FormData();

  formData.append("title", payload.title);
  formData.append("description", payload.description);
  formData.append("category", payload.category);
  formData.append("genre", payload.genre);
  formData.append("mood", payload.mood);
  formData.append("key_signature", payload.key_signature);
  formData.append("bpm", payload.bpm);
  formData.append("duration", payload.duration);
  formData.append("status", payload.status);

  formData.append("licenses[basic]", payload.licenses.basic);
  formData.append("licenses[standard]", payload.licenses.standard);
  formData.append("licenses[unlimited]", payload.licenses.unlimited);
  formData.append("licenses[exclusive]", payload.licenses.exclusive);

  formData.append("audio_preview", payload.audio_preview);
  formData.append("audio_file", payload.audio_file);
  formData.append("wave_file", payload.wave_file);
  formData.append("stem_file", payload.stem_file);
  formData.append("cover_image", payload.cover_image);

  return apiClient<CreateBeatResponse>("/admin/create/beats", {
    method: "POST",
    token,
    body: formData,
    headers: {},
  });
}

// Admin Edit beat
export type UpdateBeatResponse = {
  success: boolean;
  message: string;
};

export async function updateAdminBeat(
  token: string,
  beatUUID: string,
  payload: Partial<CreateBeatPayload>
) {
  const formData = new FormData();

  if (payload.title) {
    formData.append("title", payload.title);
  }

  if (payload.description) {
    formData.append("description", payload.description);
  }

  if (payload.category) {
    formData.append("category", payload.category);
  }

  if (payload.genre) {
    formData.append("genre", payload.genre);
  }

  if (payload.mood) {
    formData.append("mood", payload.mood);
  }

  if (payload.key_signature) {
    formData.append("key_signature", payload.key_signature);
  }

  if (payload.bpm) {
    formData.append("bpm", payload.bpm);
  }

  if (payload.duration) {
    formData.append("duration", payload.duration);
  }

  if (payload.status) {
    formData.append("status", payload.status);
  }

 if (payload.licenses?.exclusive) {
    formData.append("licenses[exclusive]", payload.licenses.exclusive);
  }

  if (payload.audio_preview) {
    formData.append("audio_preview", payload.audio_preview);
  }

  if (payload.audio_file) {
    formData.append("audio_file", payload.audio_file);
  }

  if (payload.wave_file) {
    formData.append("wave_file", payload.wave_file);
  }

  if (payload.stem_file) {
    formData.append("stem_file", payload.stem_file);
  }

  if (payload.cover_image) {
    formData.append(
      "cover_image",
      payload.cover_image
    );
  }

  return apiClient<UpdateBeatResponse>(
    `/admin/beats/${beatUUID}`,
    {
      method: "POST",
      token,
      body: formData,
    }
  );
}


// Admin search beats
export type SearchAdminBeatsParams = {
  page?: number;
  limit?: number;
  query: string;
};

function buildSearchBeatsQuery(params: SearchAdminBeatsParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  searchParams.set("query", params.query);

  return `?${searchParams.toString()}`;
}

export async function searchAdminBeats(
  token: string,
  params: SearchAdminBeatsParams
) {
  return apiClient<GetAdminBeatsData>(
    `/admin/beats/search${buildSearchBeatsQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}



// wasabi
export type MultipartUploadPurpose =
  | "watermark_audio"
  | "beats"
  | "waves"
  | "stem_zip";

export type CreateMultipartUploadPayload = {
  fileName: string;
  fileType: string;
  uploadPurpose: MultipartUploadPurpose;
};

export type CreateMultipartUploadResponse = {
  success: boolean;
  message?: string;
  uploadId: string;
  fileKey: string;
  bucket: string;
};

export async function createMultipartUpload(
  token: string,
  payload: CreateMultipartUploadPayload
) {
  const response = await apiClient<CreateMultipartUploadResponse>(
    "/uploads/create-multipart",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );

  if (response.data?.success === false) {
    throw new Error(response.data.message || "Could not start multipart upload");
  }

  if (!response.data?.uploadId || !response.data.fileKey || !response.data.bucket) {
    throw new Error("Multipart upload response is missing required upload details");
  }

  return response;
}

export type PresignedMultipartPartPayload = {
  uploadId: string;
  fileKey: string;
  bucket: string;
  partNumber: number;
};

export type PresignedMultipartPartResponse = {
  success: boolean;
  url: string;
};

export async function getPresignedMultipartPartUrl(
  token: string,
  payload: PresignedMultipartPartPayload
) {
  return apiClient<PresignedMultipartPartResponse>(
    "/uploads/presigned-part",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}

export type UploadedMultipartPart = {
  PartNumber: number;
  ETag: string;
};

export async function completeMultipartUpload(
  token: string,
  payload: {
    uploadId: string;
    fileKey: string;
    bucket: string;
    parts: UploadedMultipartPart[];
  }
) {
  return apiClient(
    "/uploads/complete-multipart",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}

export async function abortMultipartUpload(
  token: string,
  payload: {
    uploadId: string;
    fileKey: string;
    bucket: string;
  }
) {
  return apiClient(
    "/abort/multipart",
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}

