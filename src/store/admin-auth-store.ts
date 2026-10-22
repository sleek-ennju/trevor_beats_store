import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  adminLogin,
  adminLogout,
  type AdminLoginData,
  type AdminLoginPayload,
} from "@/lib/api/admin-auth-api";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  status: string;
  roles: string;
  photo?: string | null;
};

type AdminAuthStore = {
  admin: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (payload: AdminLoginPayload) => Promise<string>;
  logout: () => Promise<void>;
  clearSession: () => void;
  setAdminPhoto: (photo: string | null) => void;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAdminLoginData(data: unknown): data is AdminLoginData {
  return (
    isRecord(data) &&
    typeof data.id === "string" &&
    typeof data.email === "string" &&
    typeof data.name === "string" &&
    typeof data.status === "string" &&
    typeof data.roles === "string" &&
    typeof data.token === "string"
  );
}

function getAdminLoginErrorMessage(data: unknown) {
  if (!isRecord(data)) {
    return "Admin login failed";
  }

  if (typeof data.error === "string") {
    return data.error;
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  return "Admin login failed";
}

export const useAdminAuthStore = create<AdminAuthStore>()(
  persist(
    (set) => ({
      admin: null,
      token: null,
      isAuthenticated: false,
      hasHydrated: false,
      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },
      

      login: async (payload) => {
        const response = await adminLogin(payload);

        if (!response.success || !isAdminLoginData(response.data)) {
          throw new Error(getAdminLoginErrorMessage(response.data));
        }

        set({
          admin: mapAdmin(response.data),
          token: response.data.token,
          isAuthenticated: true,
        });

        return response.data.message || "Login successful";
      },

      logout: async () => {
        const currentToken = useAdminAuthStore.getState().token;

        try {
          if (currentToken) {
            await adminLogout(currentToken);
          }
        } catch (error) {
          console.error("ADMIN LOGOUT ERROR:", error);
        } finally {
          useAdminAuthStore.getState().clearSession();
        }
      },

      clearSession: () => {
        set({
          admin: null,
          token: null,
          isAuthenticated: false,
        });
      },

      setAdminPhoto: (photo) => {
          const currentAdmin = useAdminAuthStore.getState().admin;

          if (!currentAdmin) return;

          set({
            admin: {
              ...currentAdmin,
              photo,
            },
          });
        },
      }),
    {
      name: "trevorbeats-admin-auth",

      partialize: (state) => ({
        admin: state.admin,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),

      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
