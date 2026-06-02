import { apiClient } from "@/lib/api/api-client";

export type AdminServiceStatus =
  | "draft"
  | "pending_payment"
  | "paid"
  | "completed"
  | "cancelled"
  | "failed"
  | string;

export type AdminServiceType =
  | "bookings"
  | "songwriting"
  | "mix_mastering"
  | "promotions"
  | string;

export type AdminBookingDetails = {
  selected_date: string;
  selected_time: string;
  end_time: string;
  duration: string;
  session_type: string;
  notes: string;
};

export type AdminSongwritingDetails = {
  number_of_songs: string;
};

export type AdminMixMasteringDetails = {
  customer_message: string;
  mix_file?: string;
  submitted_at?: string;
  backup_needed: string;
};

export type AdminSessionService = {
  uuid: string;
  service_type: AdminServiceType;
  service_title: string;
  amount: number;
  currency: string;
  status: AdminServiceStatus;
  admin_notes: string | null;
  user_notes: string | null;
  paid_at: string | null;
  order_uuid: string;
  order_number: string;
  user_uuid: string;
  user_name: string;
  user_email: string;
  user_phone: string | null;
  is_date_blocked: boolean;
  is_time_slot_blocked: boolean;
  metadata: Record<string, unknown>;
  service_type_label: string;
  status_label: string;
  created_at_formatted: string;
  updated_at_formatted: string;
  booking_details?: AdminBookingDetails;
  songwriting_details?: AdminSongwritingDetails;
  mix_mastering_details?: AdminMixMasteringDetails;
};

export type AdminServicesPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type GetAdminServicesParams = {
  page?: number;
  limit?: number;
  status?: string;
  service_type?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
};

export type GetAdminServicesData = {
  success: boolean;
  data: AdminSessionService[];
  pagination: AdminServicesPagination;
};

function buildAdminServicesQuery(params: GetAdminServicesParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.status) searchParams.set("status", params.status);
  if (params.service_type) searchParams.set("service_type", params.service_type);
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);
  if (params.search) searchParams.set("search", params.search);

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminSessionServices(
  token: string,
  params: GetAdminServicesParams = {}
) {
  return apiClient<GetAdminServicesData>(
    `/admin/sessions${buildAdminServicesQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

// single service
export type AdminSingleSessionService = AdminSessionService & {
  order_total: number;
  order_currency: string;
};

export type GetAdminSingleServiceData = {
  success: boolean;
  data: AdminSingleSessionService;
};

export async function getAdminSingleSessionService(
  token: string,
  serviceUuid: string
) {
  return apiClient<GetAdminSingleServiceData>(
    `/admin/sessions/${serviceUuid}`,
    {
      method: "GET",
      token,
    }
  );
}

export type AdminServiceActionResponse = {
  success: boolean;
  message: string;
};

export type AdminServiceTypeItem = {
  value: string;
  label: string;
};

export type GetAdminServiceTypesData = {
  success: boolean;
  data: AdminServiceTypeItem[];
};

export async function deleteAdminSessionService(
  token: string,
  serviceUuid: string
) {
  return apiClient<AdminServiceActionResponse>(
    `/admin/sessions/${serviceUuid}`,
    {
      method: "DELETE",
      token,
    }
  );
}

export type CancelAdminSessionServicePayload = {
  reason: string;
};

export async function cancelAdminSessionService(
  token: string,
  serviceUuid: string,
  payload: CancelAdminSessionServicePayload
) {
  return apiClient<AdminServiceActionResponse>(
    `/admin/sessions/${serviceUuid}/cancel`,
    {
      method: "POST",
      token,
      body: JSON.stringify(payload),
    }
  );
}