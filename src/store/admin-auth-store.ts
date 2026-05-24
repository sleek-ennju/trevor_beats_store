import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  adminLogin,
  type AdminLoginData,
  type AdminLoginPayload,
} from "@/lib/api/admin-auth-api";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  status: string;
  roles: string;
};

type AdminAuthStore = {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (payload: AdminLoginPayload) => Promise<string>;
  logout: () => void;
};

function mapAdmin(data: AdminLoginData): AdminUser {
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    status: data.status,
    roles: data.roles,
  };
}

function isAdminLoginData(data: AdminLoginData | { error: string }): data is AdminLoginData {
  return "token" in data;
}

export const useAdminAuthStore = create<AdminAuthStore>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,

      login: async (payload) => {
        const response = await adminLogin(payload);

        if (!response.data.success || !isAdminLoginData(response.data.data)) {
          const errorMessage =
            "error" in response.data.data
              ? response.data.data.error
              : "Admin login failed";

          throw new Error(errorMessage);
        }

        const adminData = response.data.data;

        set({
          admin: mapAdmin(adminData),
          token: adminData.token,
          isAuthenticated: true,
        });

        return adminData.message || "Login successful";
      },

      logout: () => {
        set({
          admin: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "trevorbeats-admin-auth",
    }
  )
);