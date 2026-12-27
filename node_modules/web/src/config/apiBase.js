const ENV_API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function resolveApiUrl() {
  if (typeof window !== "undefined") {
    const host = window.location.hostname || "";
    if (host.endsWith(".run.app")) {
      return "";
    }
    if (ENV_API_URL) {
      return ENV_API_URL;
    }
    if (host === "localhost" || host === "127.0.0.1") {
      return "";
    }
  }

  return ENV_API_URL;
}

export const API_URL = resolveApiUrl();
