import { apiClient } from "@/lib/api/api-client";

export type AdminBlockedDate = {
  uuid: string | null;
  blocked_date: string;
  formatted_blocked_date: string;
  reason: string;
  created_at: string;
  updated_at: string;
};

export type AdminAvailabilityPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type GetAdminBlockedDatesParams = {
  page?: number;
  limit?: number;
  date_from?: string;
  date_to?: string;
};

export type GetAdminBlockedDatesData = {
  success: boolean;
  data: AdminBlockedDate[];
  pagination: AdminAvailabilityPagination;
};

function buildBlockedDatesQuery(params: GetAdminBlockedDatesParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminBlockedDates(
  token: string,
  params: GetAdminBlockedDatesParams = {}
) {
  return apiClient<GetAdminBlockedDatesData>(
    `/admin/studio/blocked-dates${buildBlockedDatesQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

// Blocked slot
export type AdminBlockedSlot = {
  uuid: string;
  blocked_date: string;
  start_time: string;
  end_time: string;
  reason: string;
  created_at: string;
  updated_at: string;
  formatted_blocked_date: string;
};

export type GetAdminBlockedSlotsParams = {
  page?: number;
  limit?: number;
  date?: string;
  date_from?: string;
  date_to?: string;
};

export type GetAdminBlockedSlotsData = {
  success: boolean;
  data: AdminBlockedSlot[];
  pagination: AdminAvailabilityPagination;
};

function buildBlockedSlotsQuery(params: GetAdminBlockedSlotsParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.date) searchParams.set("date", params.date);
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminBlockedSlots(
  token: string,
  params: GetAdminBlockedSlotsParams = {}
) {
  return apiClient<GetAdminBlockedSlotsData>(
    `/admin/studio/blocked-slots${buildBlockedSlotsQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

export type CreateBlockedDatePayload = {
  blocked_date: string;
  reason: string;
};

export type CreateBlockedSlotPayload = {
  blocked_date: string;
  start_time: string;
  end_time: string;
  reason: string;
};

export type CreateAvailabilityResponse = {
  success: boolean;
  message: string;
  data: {
    uuid: string;
  };
};

export async function createAdminBlockedDate(
  token: string,
  payload: CreateBlockedDatePayload
) {
  return apiClient<CreateAvailabilityResponse>("/admin/studio/blocked-dates", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export async function createAdminBlockedSlot(
  token: string,
  payload: CreateBlockedSlotPayload
) {
  return apiClient<CreateAvailabilityResponse>("/admin/studio/blocked-slots", {
    method: "POST",
    token,
    body: JSON.stringify(payload),
  });
}

export type UpdateBlockedDatePayload = {
  blocked_date: string;
  reason: string;
};

export async function updateAdminBlockedDate(
  token: string,
  dateUuid: string,
  payload: UpdateBlockedDatePayload
) {
  return apiClient<{ success: boolean; message: string }>(
    `/admin/studio/blocked-dates/${dateUuid}`,
    {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteAdminBlockedDate(
  token: string,
  dateUuid: string
) {
  return apiClient<{ success: boolean; message: string }>(
    `/admin/studio/blocked-dates/${dateUuid}`,
    {
      method: "DELETE",
      token,
    }
  );
}

export type UpdateBlockedSlotPayload = {
  start_time: string;
  end_time: string;
};

export async function updateAdminBlockedSlot(
  token: string,
  slotUuid: string,
  payload: UpdateBlockedSlotPayload
) {
  return apiClient<{ success: boolean; message: string }>(
    `/admin/studio/blocked-slots/${slotUuid}`,
    {
      method: "PUT",
      token,
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteAdminBlockedSlot(
  token: string,
  slotUuid: string
) {
  return apiClient<{ success: boolean; message: string }>(
    `/admin/studio/blocked-slots/${slotUuid}`,
    {
      method: "DELETE",
      token,
    }
  );
}