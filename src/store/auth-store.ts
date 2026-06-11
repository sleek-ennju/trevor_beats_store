import { create } from "zustand";
import { persist } from "zustand/middleware";
import { signInWithPopup, signOut } from "firebase/auth";
import { apiClient } from "@/lib/api/api-client";
import { auth, googleProvider } from "@/lib/firebase";

export type AuthUser = {
  id: string;
  email: string;
  username: string;
  roles: string;
  status?: string;
};

type AuthResponseData = {
  message?: string;
  id?: string;
  uuid?: string;
  email: string;
  roles: string;
  status?: string;
  username: string;
  accessToken: string;
  trevorbeats?: boolean;
  success?: boolean;
  provider?: string;
};

type RegisterPayload = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type AuthState = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  hasHydrated: boolean;

  login: (email: string, password: string) => Promise<string>;
  register: (payload: RegisterPayload) => Promise<string>;
  loginWithGoogle: () => Promise<string>;
  logout: () => Promise<void>;
  setHasHydrated: (value: boolean) => void;
};

function getUserId(data: AuthResponseData): string {
  return data.id ?? data.uuid ?? "";
}

function mapAuthUser(data: AuthResponseData): AuthUser {
  return {
    id: getUserId(data),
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
      hasHydrated: false,

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },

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

        return response.data.message ?? "Login successful";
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

        return response.data.message ?? "Registration successful";
      },

      loginWithGoogle: async () => {
        await signOut(auth);

        const result = await signInWithPopup(auth, googleProvider);
        const firebaseToken = await result.user.getIdToken();

        const response = await apiClient<AuthResponseData>("/oauth/google", {
          method: "POST",
          body: JSON.stringify({ token: firebaseToken }),
        });

        set({
          user: mapAuthUser(response.data),
          token: response.data.accessToken,
          isAuthenticated: true,
        });

        return "Google login successful";
      },

      logout: async () => {
        await signOut(auth).catch(() => undefined);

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
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);