# Cutting Edge Enterprises Mobile (Expo SDK 57)

Pure **JavaScript / JSX** (no TypeScript) iOS and Android app targeting **Expo SDK 57 / React Native 0.86 / React 19.2**.
Kept isolated from root web Vite dependencies so `npm run build` for web stays clean; shared domain logic lives in `../../packages/shared` and is resolved via `metro.config.js`.

## Getting Started

```bash
cd frontend/mobile
npm install
npx expo install --fix
# Create or edit frontend/mobile/.env with your API URL, then start with cache cleared:
npx expo start -c
```

### API Base URL (`frontend/mobile/.env`)
Expo only reads `.env` from `frontend/mobile/` (not the repo root) and caches `EXPO_PUBLIC_*` values at bundle time, so always run **`npx expo start -c`** after changing `.env`.

- **Physical Device (current `.env`):** `EXPO_PUBLIC_API_URL=http://192.168.29.162:5000`
- **Android Emulator:** `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000`
- **iOS Simulator:** `EXPO_PUBLIC_API_URL=http://localhost:5000`
- **Production:** `EXPO_PUBLIC_API_URL=https://cuttingedge-commercial-backend-1.onrender.com`

If `EXPO_PUBLIC_API_URL` is unset, `src/config/env.js` automatically tries to infer your machine's LAN IP from Expo's `hostUri` on port `5000` before falling back to the emulator/simulator localhost address.

## Implemented (Phases 1–3)
- Secure auth (`expo-secure-store`), 401 auto-refresh, Login/Register, and Delete Account (`DELETE /auth/me`)
- Paginated Products catalogue + search, auth-aware Product Detail (Add to Cart / Wishlist / Govt Enquiry)
- Cart tab with live item count badge and GST/CGST/SGST math from `@shared/pricing`
- Saved Addresses CRUD, live pincode serviceability check (`POST /delivery/check`)
- Checkout with native Razorpay SDK (`react-native-razorpay`, EAS Dev Build) + UPI status reconciliation + direct Invoice order fallback
- Order History & Order Details with payment verification button
- Service Detail & Enquiry submission, plus unified **Quotes & Enquiries** hub with PDF download/share and Accept/Approve/Reject actions

## Build Android APK & Publish QR to Website

1. Sign in to Expo Application Services and build the APK:
   ```bash
   cd frontend/mobile
   npx eas-cli login
   npm run build:android:apk
   ```
2. Download the generated `.apk` from the EAS build page and either:
   - **Host it directly:** save it as `frontend/web/public/downloads/cutting-edge-enterprises.apk` (or `backend/downloads/cutting-edge-enterprises.apk`), **OR**
   - **Host it externally (GitHub Releases / S3 / EAS artifact link):** set `ANDROID_APK_URL=https://...` on the server (or `VITE_ANDROID_APK_URL=https://...` in `frontend/web/.env`).
3. The website (`/android` and the Home page download section) automatically detects the APK and renders a live scannable QR code plus direct download button.

