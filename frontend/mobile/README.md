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

## Next Phases
- **Phase 3 (Commerce & Payments):** Add Cart (reusing `@shared/pricing`), Address management, and `react-native-razorpay` using an **EAS Development Build** (`eas build --profile development`). Poll `GET /payments/razorpay/status/:orderId` when returning from UPI apps.
- **Phase 4 (Quotes, Reviews & Notifications):** Wire Govt/Service Quote PDF download via `src/lib/pdf.ts`, `expo-image-picker` + `expo-image-manipulator` for review photos, and `expo-notifications` posting tokens to `POST /auth/push-token`.
