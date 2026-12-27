import { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppDrawer } from "@/components/AppDrawer";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";
import { useAppTheme } from "@/theme/colors";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { colors, isDark } = useAppTheme();
  const hydrate = useAuthStore((s) => s.hydrate);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const user = useAuthStore((s) => s.user);
  const fetchCart = useCartStore((s) => s.fetchCart);
  const resetLocalCart = useCartStore((s) => s.resetLocal);
  const hydrateTheme = useUIStore((s) => s.hydrateTheme);

  useEffect(() => {
    void hydrateTheme();
    void hydrate();
  }, [hydrate, hydrateTheme]);

  useEffect(() => {
    if (!isHydrated) return;
    void SplashScreen.hideAsync().catch(() => {});
    if (user?.clientType === "PRIVATE") {
      void fetchCart();
    } else {
      resetLocalCart();
    }
  }, [isHydrated, user?._id, user?.clientType, fetchCart, resetLocalCart]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <SafeAreaProvider>
          <StatusBar style={isDark ? "light" : "dark"} />
          <Stack
            screenOptions={{
              headerShown: false,
              animation: "slide_from_right",
              contentStyle: { backgroundColor: colors.bg },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="login"
              options={{ presentation: "modal", animation: "slide_from_bottom" }}
            />
            <Stack.Screen
              name="register"
              options={{ presentation: "modal", animation: "slide_from_bottom" }}
            />
            <Stack.Screen name="reset-password" />
            <Stack.Screen name="product/[id]" />
            <Stack.Screen name="service/[slug]" />
            <Stack.Screen name="checkout" />
            <Stack.Screen name="addresses" />
            <Stack.Screen name="wishlist" />
            <Stack.Screen name="orders/index" />
            <Stack.Screen name="orders/[id]" />
            <Stack.Screen name="quotes/index" />
          </Stack>
          <AppDrawer />
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
