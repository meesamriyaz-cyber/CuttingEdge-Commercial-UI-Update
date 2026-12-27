import { createApiClient } from "@shared/apiClient";
import { API_URL } from "@/config/env";
import { useAuthStore } from "@/store/authStore";

const client = createApiClient({
  getBaseUrl: () => API_URL,
  useCredentials: false,
  defaultTimeoutMs: 35000,
  getAccessToken: () => useAuthStore.getState().accessToken,
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  onTokensRefreshed: async ({ accessToken, user }) => {
    await useAuthStore.getState().setSession({ accessToken, user });
  },
  onSessionExpired: async () => {
    await useAuthStore.getState().expireSession();
  },
});

export const apiRequest = client.request;
export const refreshSessionOnce = client.refreshSessionOnce;
