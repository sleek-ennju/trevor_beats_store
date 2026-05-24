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
  error: string;
};

export type AdminLoginResponse = {
  success: boolean;
  status: number;
  data: AdminLoginData | AdminLoginErrorData;
};

export async function adminLogin(payload: AdminLoginPayload) {
  return apiClient<AdminLoginResponse>("/admin/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}