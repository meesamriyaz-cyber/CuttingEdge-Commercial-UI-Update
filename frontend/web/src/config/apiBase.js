const ENV_API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

function resolveApiUrl() {
  if (typeof window !== "undefined") {
    const host = window.location.hostname || "";
    const isSameOriginPreview =
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".run.app");

    if (isSameOriginPreview) {
      return "";
    }
  }

  return ENV_API_URL;
}

export const API_URL = resolveApiUrl();
