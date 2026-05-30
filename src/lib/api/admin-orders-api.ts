import { apiClient } from "@/lib/api/api-client";

export type AdminOrderStatus =
  | "pending"
  | "paid"
  | "refund"
  | "processing"
  | "failed"
  | string;

export type AdminOrderPaymentMethod =
  | "stripe"
  | "paypal"
  | "crypto"
  | "paystack"
  | string;

export type AdminOrder = {
  uuid: string;
  reference: string;
  order_number: string;
  total_amount: string;
  currency: string;
  order_type: string | null;
  status: AdminOrderStatus;
  payment_method: AdminOrderPaymentMethod;
  created_at: string;
  updated_at: string;
  customer_uuid: string;
  customer_name: string;
  customer_email: string;
  total_items: number;
  transaction_reference: string | null;
  transaction_method: string | null;
  transaction_status: string | null;
};

export type AdminOrdersPagination = {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
};

export type GetAdminOrdersParams = {
  page?: number;
  limit?: number;
  status?: string;
  payment_method?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
};

export type GetAdminOrdersData = {
  success: boolean;
  data: AdminOrder[];
  pagination: AdminOrdersPagination;
};

function buildAdminOrdersQuery(params: GetAdminOrdersParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));
  if (params.status) searchParams.set("status", params.status);
  if (params.payment_method) {
    searchParams.set("payment_method", params.payment_method);
  }
  if (params.date_from) searchParams.set("date_from", params.date_from);
  if (params.date_to) searchParams.set("date_to", params.date_to);
  if (params.search) searchParams.set("search", params.search);

  const queryString = searchParams.toString();

  return queryString ? `?${queryString}` : "";
}

export async function getAdminOrders(
  token: string,
  params: GetAdminOrdersParams = {}
) {
  return apiClient<GetAdminOrdersData>(
    `/admin/orders${buildAdminOrdersQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}

// Admin single order details
export type AdminOrderItem = {
  uuid: string;
  price: string;
  item_name: string;
  license_key: string;
  created_at: string;
  order_uuid: string;
  order_reference: string;
  order_total: string;
  order_currency: string;
  order_status: string;
  customer_uuid: string;
  beat_uuid: string;
  beat_title: string;
  beat_description: string;
  beat_category: string;
  beat_genre: string;
  beat_mood: string;
  beat_key: string;
  beat_bpm: number;
  beat_duration: string;
  beat_image: string;
  beat_preview_url: string;
  beat_wav_url: string;
  license_tier_uuid: string;
  license_tier_name: string;
  license_tier_display: string;
  license_description: string;
  vendor_uuid: string;
  vendor_name: string;
  vendor_email: string;
  customer_name: string;
  customer_email: string;
  license_price: number;
};

export type AdminOrderTransaction = {
  uuid: string;
  reference: string;
  amount: string;
  currency: string;
  payment_gateway: string;
  status: string;
  gateway_response: {
    gateway_amount: number;
    gateway_currency: string;
    fx_rate: number;
    base_currency: string;
    base_amount: number;
    payment_gateway: string;
  };
  created_at: string;
  updated_at: string;
};

export type AdminSingleOrder = AdminOrder & {
  customer_phone: string | null;
  subtotal: string;
  items: AdminOrderItem[];
  transaction: AdminOrderTransaction | null;
  created_at_formatted: string;
};

export type GetAdminSingleOrderData = {
  success: boolean;
  data: AdminSingleOrder;
};

export async function getAdminSingleOrder(token: string, orderUuid: string) {
  return apiClient<GetAdminSingleOrderData>(`/admin/orders/${orderUuid}`, {
    method: "GET",
    token,
  });
}

// Delete order
export type DeleteOrderResponse = {
  success: boolean;
  message: string;
};

export async function deleteOrder(token: string, orderUuid: string) {
  return apiClient<DeleteOrderResponse>(`/admin/orders/${orderUuid}`, {
    method: "DELETE",
    token,
  });
}

// Search orders
export type AdminSearchOrder = {
  uuid: string;
  reference: string;
  total_amount: string;
  currency: string;
  status: AdminOrderStatus;
  created_at: string;
  user_uuid: string;
  customer_name: string;
  customer_email: string;
  items_count: number;
};

export type SearchAdminOrdersParams = {
  page?: number;
  limit?: number;
  query: string;
};

export type SearchAdminOrdersData = {
  success: boolean;
  data: AdminSearchOrder[];
  pagination: AdminOrdersPagination;
};

function buildSearchOrdersQuery(params: SearchAdminOrdersParams) {
  const searchParams = new URLSearchParams();

  if (params.page) searchParams.set("page", String(params.page));
  if (params.limit) searchParams.set("limit", String(params.limit));

  searchParams.set("query", params.query);

  return `?${searchParams.toString()}`;
}

export async function searchAdminOrders(
  token: string,
  params: SearchAdminOrdersParams
) {
  return apiClient<SearchAdminOrdersData>(
    `/admin/orders/search${buildSearchOrdersQuery(params)}`,
    {
      method: "GET",
      token,
    }
  );
}