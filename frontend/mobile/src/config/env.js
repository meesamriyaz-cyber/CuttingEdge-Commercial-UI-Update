import Constants from "expo-constants";
import { Platform } from "react-native";

// Must be accessed statically so Expo's Babel plugin inlines EXPO_PUBLIC_* values.
const ENV_API_URL = (process.env.EXPO_PUBLIC_API_URL || "").trim().replace(/\/$/, "");
const EXTRA_API_URL = (Constants.expoConfig?.extra?.apiUrl || "").trim().replace(/\/$/, "");

function inferHostApiUrl() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    "";
  if (!hostUri) return "";

  const host = String(hostUri).split(":")[0]?.trim();
  if (!host || host === "localhost" || host === "127.0.0.1") {
    return "";
  }
  return `http://${host}:5000`;
}

function resolveApiUrl() {
  if (ENV_API_URL) return ENV_API_URL;
  if (EXTRA_API_URL) return EXTRA_API_URL;

  const inferred = inferHostApiUrl();
  if (inferred) return inferred;

  return Platform.OS === "android"
    ? "http://10.0.2.2:5000"
    : "http://localhost:5000";
}

export const API_URL = resolveApiUrl();
