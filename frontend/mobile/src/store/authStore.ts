import { create } from "zustand";
import { isTokenExpired } from "@shared/jwt";
import {
  clearSecureSession,
  loadSecureSession,
  saveSecureSession,
} from "@/lib/secureSession";
import { API_URL } from "@/config/env";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  clientType?: "PRIVATE" | "PUBLIC";
  govtValidationStatus?: "PENDING" | "VERIFIED" | "REJECTED";
  roles?: string[];
  departmentName?: string;
  officialEmail?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  sessionExpired: boolean;

  hydrate: () => Promise<void>;
  setSession: (payload: {
    user?: AuthUser | null;
    accessToken?: string | null;
    refreshToken?: string | null;
  }) => Promise<void>;
  expireSession: () => Promise<void>;
  login: (email: string, password: string) => Promise<AuthUser>;
  registerPrivate: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  refreshToken: null,
  isHydrated: false,
  sessionExpired: false,

  hydrate: async () => {
    try {
      const stored = await loadSecureSession();
      if (!stored.accessToken && !stored.refreshToken) {
        set({ isHydrated: true });
        return;
      }

      if (stored.accessToken && !isTokenExpired(stored.accessToken, 30_000)) {
        set({
          user: stored.user as AuthUser | null,
          accessToken: stored.accessToken,
          refreshToken: stored.refreshToken,
          isHydrated: true,
          sessionExpired: false,
        });
        return;
      }

      // Access token expired on cold start: try refreshing immediately if refresh token exists
      if (stored.refreshToken) {
        const res = await fetch(`${API_URL}/auth/refresh`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Refresh-Token": stored.refreshToken,
          },
          body: JSON.stringify({ refreshToken: stored.refreshToken }),
        });

        if (res.ok) {
          const data = await res.json();
          await saveSecureSession({
            accessToken: data.accessToken,
            user: data.user,
          });
          set({
            user: data.user,
            accessToken: data.accessToken,
            refreshToken: stored.refreshToken,
            isHydrated: true,
            sessionExpired: false,
          });
          return;
        }
      }

      await clearSecureSession();
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isHydrated: true,
        sessionExpired: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },

  setSession: async ({ user, accessToken, refreshToken }) => {
    const current = get();
    const nextUser = user !== undefined ? user : current.user;
    const nextAccess = accessToken !== undefined ? accessToken : current.accessToken;
    const nextRefresh = refreshToken !== undefined ? refreshToken : current.refreshToken;

    await saveSecureSession({
      user: nextUser,
      accessToken: nextAccess,
      refreshToken: nextRefresh,
    });

    set({
      user: nextUser,
      accessToken: nextAccess,
      refreshToken: nextRefresh,
      sessionExpired: false,
    });
  },

  expireSession: async () => {
    await clearSecureSession();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      sessionExpired: true,
    });
  },

  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.message || "Invalid credentials");
    }

    await get().setSession({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return data.user as AuthUser;
  },

  registerPrivate: async (name, email, password) => {
    const res = await fetch(`${API_URL}/auth/register/private`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.message || "Registration failed");
    }

    await get().setSession({
      user: data.user,
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });

    return data.user as AuthUser;
  },

  logout: async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: { Accept: "application/json" },
      });
    } catch {
      // Proceed with clearing local secure session even if offline
    }
    await clearSecureSession();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      sessionExpired: false,
    });
  },

  deleteAccount: async (password) => {
    const token = get().accessToken;
    const res = await fetch(`${API_URL}/auth/me`, {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ password }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(data?.message || "Could not delete account");
    }

    await clearSecureSession();
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      sessionExpired: false,
    });
  },
}));
