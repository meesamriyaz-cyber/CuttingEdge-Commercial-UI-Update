import { createApiClient } from "@shared/apiClient";
import { AUTH_PUBLIC_PATHS } from "@shared/constants";
import { useAuthStore } from "../store/authStore";
import { API_URL } from "../config/apiBase";

export { API_URL };

const readStoredSession = () => {
  try {
    return JSON.parse(localStorage.getItem("session") || "null");
  } catch {
    return null;
  }
};

const webClient = createApiClient({
  getBaseUrl: () => API_URL,
  useCredentials: true,
  getAccessToken: () => {
    try {
      const storeToken = useAuthStore.getState()?.accessToken;
      if (storeToken) return storeToken;
    } catch {
      // Fallback to stored session
    }
    return readStoredSession()?.accessToken || null;
  },
  getRefreshToken: () => {
    try {
      const storeRefresh = useAuthStore.getState()?.refreshToken;
      if (storeRefresh) return storeRefresh;
    } catch {
      // Fallback to stored session
    }
    return readStoredSession()?.refreshToken || null;
  },
  onTokensRefreshed: ({ accessToken, user }) => {
    useAuthStore.getState().setSession({ accessToken, user });
  },
  onSessionExpired: () => {
    const currentPath =
      typeof window !== "undefined" ? window.location.pathname : "";
    const isAuthPage = AUTH_PUBLIC_PATHS.some(
      (p) => currentPath === p || currentPath.startsWith(p),
    );
    if (!isAuthPage) {
      try {
        useAuthStore.getState().expireSession();
      } catch {
        localStorage.removeItem("session");
      }
      if (typeof window !== "undefined") {
        window.location.href = "/login?expired=true";
      }
    }
  },
});

export async function apiRequest(path, options = {}) {
  return webClient.request(path, options);
}
