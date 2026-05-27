import { apiClient } from "@/lib/api/api-client";

export type AdminLoginPayload = {
  email: string;
  password: string;
};

export type AdminLoginData = {
  message: string;
  id: string;
  email: string;
  name: string;
  status: string;
  roles: "admin" | string;
  token: string;
};

export type AdminLoginErrorData = {
  error?: string;
  message?: string;
};

export async function adminLogin(payload: AdminLoginPayload) {
  return apiClient<AdminLoginData | AdminLoginErrorData>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function adminLogout(token: string) {
  return apiClient<{ success: boolean }>("/admin/auth/logout", {
    method: "POST",
    token,
  });
}