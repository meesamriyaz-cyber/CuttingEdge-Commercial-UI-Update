import * as SecureStore from "expo-secure-store";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCESS_TOKEN_KEY = "ce_access_token";
const REFRESH_TOKEN_KEY = "ce_refresh_token";
const USER_CACHE_KEY = "ce_user_profile";

export async function saveSecureSession(session) {
  const ops = [];

  if (session.accessToken !== undefined) {
    ops.push(
      session.accessToken
        ? SecureStore.setItemAsync(ACCESS_TOKEN_KEY, session.accessToken)
        : SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    );
  }

  if (session.refreshToken !== undefined) {
    ops.push(
      session.refreshToken
        ? SecureStore.setItemAsync(REFRESH_TOKEN_KEY, session.refreshToken)
        : SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    );
  }

  if (session.user !== undefined) {
    ops.push(
      session.user
        ? AsyncStorage.setItem(USER_CACHE_KEY, JSON.stringify(session.user))
        : AsyncStorage.removeItem(USER_CACHE_KEY),
    );
  }

  await Promise.all(ops);
}

export async function loadSecureSession() {
  const [accessToken, refreshToken, rawUser] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
    AsyncStorage.getItem(USER_CACHE_KEY),
  ]);

  let user = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser);
    } catch {
      user = null;
    }
  }

  return { accessToken, refreshToken, user };
}

export async function clearSecureSession() {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    AsyncStorage.removeItem(USER_CACHE_KEY),
  ]);
}
