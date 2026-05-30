import { apiClient } from "@/lib/api/api-client";

export type AdminPromotionStatus =
  | "paid"
  | "pending"
  | "failed"
  | "processing"
  | "refund"
  | string;

export type AdminPromotionDetails = {
  message: string;
  track_link: string;
  track_title: string;
  promotion_type: string;
};

export type AdminPromotion = {
  uuid: string;
  service_type: string;
  service_title: string;
  amount: number;
  currency: string;
  status: AdminPromotionStatus;
  admin_notes: string | null;
  user_notes: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
  order_uuid: string;
  order_number: string;
  user_uuid: string;
  user_name: string;
  user_email: string;
  user_phone: string | null;
  metadata: AdminPromotionDetails;
  service_type_label: string;
  status_label: string;
  created_at_formatted: string;
  updated_at_formatted: string;
  promotion_details: AdminPromotionDetails;
};

export type AdminPromotionsPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type GetAdminPromotionsParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
};

export type GetAdminPromotionsData = {
  success: boolean;
  data: AdminPromotion[];
  pagination: AdminPromotionsPagination;
};

function buildAdminPromotionsQuery(params: GetAdminPromotionsParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.search) searchParams.set("search", params.search);
  if (params.status) searchParams.set("status", params.status);
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminPromotions(
  token: string,
  params: GetAdminPromotionsParams = {}
) {
  return apiClient<GetAdminPromotionsData>(
    `/admin/promotions${buildAdminPromotionsQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

// Get single promotion
export type AdminSinglePromotion = AdminPromotion & {
  order_total: number;
  order_currency: string;
  total_revenue_generated: number;
};

export type GetAdminSinglePromotionData = {
  success: boolean;
  data: AdminSinglePromotion;
};

export async function getAdminSinglePromotion(
  token: string,
  promotionUuid: string
) {
  return apiClient<GetAdminSinglePromotionData>(
    `/admin/promotions/${promotionUuid}`,
    {
      method: "GET",
      token,
    }
  );
}

// Delete promotion
export type DeletePromotionResponse = {
  success: boolean;
  message: string;
  data: {
    promotion_deleted: boolean;
    order_deleted: boolean;
    items_deleted: boolean;
    transaction_deleted: boolean;
    promotion_uuid: string;
    promotion_title: string;
  };
};

export async function deleteAdminPromotion(token: string, promoUuid: string) {
  return apiClient<DeletePromotionResponse>(`/admin/promotions/${promoUuid}`, {
    method: "DELETE",
    token,
  });
}


// Search promotions
export type AdminSearchPromotion = {
  uuid: string;
  service_title: string;
  amount: string;
  status: AdminPromotionStatus;
  created_at: string;
  user_uuid: string;
  user_name: string;
  user_email: string;
};

export type SearchAdminPromotionsParams = {
  page?: number;
  limit?: number;
  query: string;
};

export type SearchAdminPromotionsData = {
  success: boolean;
  data: AdminSearchPromotion[];
  pagination: AdminPromotionsPagination;
};

function buildSearchPromotionsQuery(params: SearchAdminPromotionsParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));

  searchParams.set("query", params.query);

  return `?${searchParams.toString()}`;
}

export async function searchAdminPromotions(
  token: string,
  params: SearchAdminPromotionsParams
) {
  return apiClient<SearchAdminPromotionsData>(
    `/admin/promotions/search${buildSearchPromotionsQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

