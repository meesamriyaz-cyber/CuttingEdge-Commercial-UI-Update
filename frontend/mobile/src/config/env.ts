import { Platform } from "react-native";

const rawEnvUrl = (process.env.EXPO_PUBLIC_API_URL || "").trim().replace(/\/$/, "");

const DEFAULT_DEV_API =
  Platform.OS === "android" ? "http://10.0.2.2:5000" : "http://localhost:5000";

export const API_URL = rawEnvUrl || DEFAULT_DEV_API;
