import { apiClient } from "@/lib/api/api-client";

export type AdminRequestPasswordResetPayload = {
  adminEmail: string;
};

export type AdminChangePasswordPayload = {
  temp_token: string;
  password: string;
  confirmPassword: string;
};

export type AdminPasswordResponseData = {
  success: boolean;
  message: string;
};

export async function requestAdminPasswordReset(
  payload: AdminRequestPasswordResetPayload
) {
  return apiClient<AdminPasswordResponseData>("/admin/auth/request/password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function changeAdminPassword(payload: AdminChangePasswordPayload) {
  return apiClient<AdminPasswordResponseData>("/admin/auth/change/password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}