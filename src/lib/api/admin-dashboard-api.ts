import { apiClient } from "@/lib/api/api-client";

export type AdminDashboardStats = {
  total_sales: string;
  total_orders: number;
  total_pending_orders: number;
  active_bookings: number;
  active_promotions: number;
};

export type AdminDashboardOrder = {
  id: number;
  uuid: string;
  reference: string;
  user_uuid: string;
  order_number: string;
  order_type: string;
  customer_email: string;
  customer_name: string;
  total_amount: string;
  currency: string;
  status: string;
  payment_method: string;
  payment_intent_id: string;
  created_at: string;
  updated_at: string;
};

export type AdminDashboardServiceRequest = {
  id: number;
  uuid: string;
  user_uuid: string;
  order_uuid: string;
  service_type: string;
  service_title: string;
  fullname: string;
  email: string;
  phone: string | null;
  amount: string;
  currency: string;
  status: string;
  metadata_json: string | null;
  admin_notes: string | null;
  customer_message: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminDashboardHomeData = {
  stats: {
    stats: AdminDashboardStats;
    recent_orders: AdminDashboardOrder[];
    recent_bookings: AdminDashboardServiceRequest[];
    recent_promotions: AdminDashboardServiceRequest[];
  };
};

export async function getAdminDashboardHome(token: string) {
  return apiClient<AdminDashboardHomeData>("/admin/dashboard/home", {
    method: "GET",
    token,
  });
}

export type AdminDashboardPhotoData = {
  success: boolean;
  photo: string | null;
};

export async function getAdminDashboardPhoto(token: string) {
  return apiClient<AdminDashboardPhotoData>("/admin/dashboard/photo", {
    method: "GET",
    token,
  });
}