# Cutting Edge Mobile (Expo SDK 57)

iOS and Android foundation app targeting **Expo SDK 57 / React Native 0.86 / React 19.2**.
Kept isolated from root web Vite dependencies so `npm run build` for web stays clean; shared domain logic lives in `../../packages/shared` and is resolved via `metro.config.js`.

## Getting Started

```bash
cd frontend/mobile
npm install
npx expo install --fix
cp .env.example .env
npx expo start
```

### API Base URL
- **Android Emulator:** `EXPO_PUBLIC_API_URL=http://10.0.2.2:5000`
- **iOS Simulator:** `EXPO_PUBLIC_API_URL=http://localhost:5000`
- **Physical Device:** `EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:5000`
- **Production:** `EXPO_PUBLIC_API_URL=https://commerce.cuttingedge-enterprises.in`

## Implemented (Phases 1–3)
- Secure auth (`expo-secure-store`), 401 auto-refresh, Login/Register, and Delete Account (`DELETE /auth/me`)
- Paginated Products catalogue + search, auth-aware Product Detail (Add to Cart / Wishlist / Govt Enquiry)
- Cart tab with live item count badge and GST/CGST/SGST math from `@shared/pricing`
- Saved Addresses CRUD, live pincode serviceability check (`POST /delivery/check`)
- Checkout with native Razorpay SDK (`react-native-razorpay`, EAS Dev Build) + UPI status reconciliation + direct Invoice order fallback
- Order History & Order Details with payment verification button
- Service Detail & Enquiry submission, plus unified **Quotes & Enquiries** hub with PDF download/share and Accept/Approve/Reject actions

## Next Phase (Phase 4 — Polish & Store Readiness)
- **Review photos:** `expo-image-picker` + `expo-image-manipulator` (resize/compress before upload)
- **Push notifications:** `expo-notifications` posting tokens to `POST /auth/push-token`
- **Deep link screen:** `app/reset-password.tsx` matching Universal Links / App Links in `app.json`
- **EAS Build & Store prep:** `eas build --profile development` (test Razorpay/UPI on real device), app icon/splash assets, and store screenshots
