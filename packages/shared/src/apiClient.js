/**
 * Platform-agnostic API client factory for Web (Vite) and Mobile (Expo / React Native).
 * Always sends Accept: application/json to avoid SPA HTML fallback collisions,
 * and performs single-flight access-token refresh on 401 responses.
 */
export function createApiClient({
  getBaseUrl,
  getAccessToken,
  getRefreshToken,
  onTokensRefreshed,
  onSessionExpired,
  useCredentials = false,
  skipRefreshPaths = [
    "/auth/login",
    "/auth/register/private",
    "/auth/register/govt",
    "/auth/refresh",
    "/auth/logout",
    "/auth/password/request-password-reset",
    "/auth/password/reset-password",
  ],
}) {
  let inflightRefresh = null;

  async function parseResponseBody(res) {
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        return await res.json();
      } catch {
        return null;
      }
    }
    try {
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  }

  async function refreshSessionOnce() {
    if (inflightRefresh) {
      return inflightRefresh;
    }

    inflightRefresh = (async () => {
      const baseUrl = (getBaseUrl() || "").replace(/\/$/, "");
      const refreshToken = await getRefreshToken?.();
      if (!refreshToken && !useCredentials) {
        throw new Error("Refresh token missing");
      }

      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          ...(refreshToken ? { "X-Refresh-Token": refreshToken } : {}),
        },
        body: JSON.stringify(refreshToken ? { refreshToken } : {}),
        ...(useCredentials ? { credentials: "include" } : {}),
      });

      const payload = await parseResponseBody(res);
      if (!res.ok || !payload?.accessToken) {
        const err = new Error(payload?.message || "Session expired");
        err.status = res.status;
        err.payload = payload;
        throw err;
      }

      await onTokensRefreshed?.({
        accessToken: payload.accessToken,
        user: payload.user,
      });

      return payload.accessToken;
    })().finally(() => {
      inflightRefresh = null;
    });

    return inflightRefresh;
  }

  async function request(path, options = {}, _retried = false) {
    const baseUrl = (getBaseUrl() || "").replace(/\/$/, "");
    const url = `${baseUrl}${path}`;

    const {
      headers = {},
      method = "GET",
      body = null,
      skipAuth = false,
      skipRefresh = false,
      signal,
    } = options;

    const accessToken = skipAuth ? null : await getAccessToken?.();

    const finalHeaders = {
      Accept: "application/json",
      ...(body !== null && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...headers,
    };

    if (accessToken && !finalHeaders.Authorization) {
      finalHeaders.Authorization = `Bearer ${accessToken}`;
    }

    const formattedBody =
      body === null || body === undefined
        ? undefined
        : typeof body === "string" || body instanceof FormData
          ? body
          : JSON.stringify(body);

    const res = await fetch(url, {
      method,
      headers: finalHeaders,
      body: formattedBody,
      signal,
      ...(useCredentials ? { credentials: "include" } : {}),
    });

    if (res.status === 401 && !_retried && !skipAuth && !skipRefresh) {
      const shouldSkip = skipRefreshPaths.some((p) => path.startsWith(p));
      if (!shouldSkip) {
        try {
          await refreshSessionOnce();
          return request(path, options, true);
        } catch (refreshErr) {
          await onSessionExpired?.(refreshErr);
        }
      }
    }

    const payload = await parseResponseBody(res);

    if (!res.ok) {
      const message =
        (payload && (payload.message || payload.error)) ||
        res.statusText ||
        "Request failed";
      const error = new Error(message);
      error.status = res.status;
      error.payload = payload;
      throw error;
    }

    return payload;
  }

  return {
    request,
    refreshSessionOnce,
  };
}
