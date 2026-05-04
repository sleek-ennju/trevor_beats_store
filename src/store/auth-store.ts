import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiClient } from "@/lib/api/api-client";

type AuthUser = {
  id: string;
  email: string;
  username: string;
  roles: string;
  status?: string;
};

type AuthResponseData = {
  message: string;
  id: string;
  email: string;
  roles: string;
  status?: string;
  username: string;
  accessToken: string;
  trevorbeats: boolean;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<string>;
  register: (payload: {
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
  }) => Promise<string>;
  logout: () => void;
};

function mapAuthUser(data: AuthResponseData): AuthUser {
  return {
    id: data.id,
    email: data.email,
    username: data.username,
    roles: data.roles,
    status: data.status,
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email, password) => {
        const response = await apiClient<AuthResponseData>("/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });

        set({
          user: mapAuthUser(response.data),
          token: response.data.accessToken,
          isAuthenticated: true,
        });

        return response.data.message;
      },

      register: async (payload) => {
        const response = await apiClient<AuthResponseData>("/auth/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        set({
          user: mapAuthUser(response.data),
          token: response.data.accessToken,
          isAuthenticated: true,
        });

        return response.data.message;
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: "trevor-beats-auth",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);