import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { API_URL } from "@/config/env";
import { refreshSessionOnce } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

async function downloadWithToken(apiPath, targetUri, token) {
  return FileSystem.downloadAsync(`${API_URL}${apiPath}`, targetUri, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/pdf",
    },
  });
}

/**
 * Downloads an authenticated PDF (govt quote or service quote) with Bearer auth,
 * automatically refreshes the session once on HTTP 401, and opens the native share sheet.
 */
export async function downloadAndSharePdf(apiPath, filename) {
  let token = useAuthStore.getState().accessToken;
  if (!token) {
    throw new Error("Please sign in to download this PDF.");
  }

  const safeName = String(filename || "document.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
  const targetUri = `${FileSystem.cacheDirectory}${safeName}`;
  let result = await downloadWithToken(apiPath, targetUri, token);

  if (result.status === 401) {
    try {
      token = await refreshSessionOnce();
      result = await downloadWithToken(apiPath, targetUri, token);
    } catch {
      await useAuthStore.getState().expireSession();
      throw new Error("Your session expired. Please sign in again to download this PDF.");
    }
  }

  if (result.status !== 200) {
    throw new Error(`Could not download PDF (status ${result.status})`);
  }

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Sharing is not available on this device.");
  }

  await Sharing.shareAsync(result.uri, {
    mimeType: "application/pdf",
    UTI: "com.adobe.pdf",
  });
}
