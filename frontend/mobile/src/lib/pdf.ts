import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { API_URL } from "@/config/env";
import { useAuthStore } from "@/store/authStore";

/**
 * Downloads an authenticated PDF (govt quote or service quote) with Bearer auth
 * and opens the native iOS/Android share sheet.
 */
export async function downloadAndSharePdf(apiPath: string, filename: string): Promise<void> {
  const token = useAuthStore.getState().accessToken;
  if (!token) {
    throw new Error("Please sign in to download this PDF.");
  }

  const targetUri = `${FileSystem.cacheDirectory}${filename}`;
  const result = await FileSystem.downloadAsync(`${API_URL}${apiPath}`, targetUri, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/pdf",
    },
  });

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
