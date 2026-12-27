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
  defaultTimeoutMs = 15000,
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

  async function fetchWithTimeout(url, init, timeoutMs, externalSignal) {
    const controller = new AbortController();
    let timedOut = false;
    const onExternalAbort = () => controller.abort();

    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener("abort", onExternalAbort, { once: true });
      }
    }

    const timer =
      timeoutMs > 0
        ? setTimeout(() => {
            timedOut = true;
            controller.abort();
          }, timeoutMs)
        : null;

    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } catch (err) {
      if (timedOut) {
        const timeoutErr = new Error("Request timed out. Check your connection and try again.");
        timeoutErr.code = "ETIMEDOUT";
        throw timeoutErr;
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener("abort", onExternalAbort);
      }
    }
  }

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

      const res = await fetchWithTimeout(
        `${baseUrl}/auth/refresh`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            ...(refreshToken ? { "X-Refresh-Token": refreshToken } : {}),
          },
          body: JSON.stringify(refreshToken ? { refreshToken } : {}),
          ...(useCredentials ? { credentials: "include" } : {}),
        },
        defaultTimeoutMs,
      );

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
      timeoutMs = defaultTimeoutMs,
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

    const res = await fetchWithTimeout(
      url,
      {
        method,
        headers: finalHeaders,
        body: formattedBody,
        ...(useCredentials ? { credentials: "include" } : {}),
      },
      timeoutMs,
      signal,
    );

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

    if (res.status === 204) {
      return null;
    }

    const contentType = res.headers.get("content-type") || "";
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

    if (payload === null && contentType && !contentType.includes("application/json")) {
      const error = new Error(
        "Unexpected server response (expected JSON). Please check the API URL configuration.",
      );
      error.status = res.status;
      error.code = "INVALID_CONTENT_TYPE";
      throw error;
    }

    return payload;
  }

  return {
    request,
    refreshSessionOnce,
  };
}
