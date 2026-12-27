const BASE64_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/**
 * Pure-JS base64 decoder that works identically in browsers, Node.js, and React Native (Hermes)
 * without relying on window.atob.
 */
export function decodeBase64(input) {
  if (typeof input !== "string" || !input) return "";

  const sanitized = input.replace(/[^A-Za-z0-9+/=]/g, "");
  let output = "";

  for (let i = 0; i < sanitized.length; i += 4) {
    const enc1 = BASE64_CHARS.indexOf(sanitized.charAt(i));
    const enc2 = BASE64_CHARS.indexOf(sanitized.charAt(i + 1));
    const enc3 = BASE64_CHARS.indexOf(sanitized.charAt(i + 2));
    const enc4 = BASE64_CHARS.indexOf(sanitized.charAt(i + 3));

    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;

    output += String.fromCharCode(chr1);
    if (enc3 !== -1 && sanitized.charAt(i + 2) !== "=") {
      output += String.fromCharCode(chr2);
    }
    if (enc4 !== -1 && sanitized.charAt(i + 3) !== "=") {
      output += String.fromCharCode(chr3);
    }
  }

  return output;
}

export function decodeJwtPayload(token) {
  if (typeof token !== "string" || !token) return null;

  try {
    const parts = token.split(".");
    if (parts.length < 2 || !parts[1]) return null;

    const normalized = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(
      normalized.length + ((4 - (normalized.length % 4)) % 4),
      "=",
    );

    const jsonString = decodeBase64(padded);
    return JSON.parse(jsonString);
  } catch {
    return null;
  }
}

export function getTokenExpiryMs(token) {
  const decoded = decodeJwtPayload(token);
  return typeof decoded?.exp === "number" ? decoded.exp * 1000 : null;
}

export function isTokenExpired(token, skewMs = 0) {
  const expiresAt = getTokenExpiryMs(token);
  if (!expiresAt) return false;
  return expiresAt - skewMs <= Date.now();
}
