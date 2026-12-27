import { useCallback, useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AnimatedSplash } from "@/components/AnimatedSplash";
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
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    void hydrateTheme();
    void hydrate();
  }, [hydrate, hydrateTheme]);

  useEffect(() => {
    if (!isHydrated) return;
    if (user?.clientType === "PRIVATE") {
      void fetchCart();
    } else {
      resetLocalCart();
    }
  }, [isHydrated, user?._id, user?.clientType, fetchCart, resetLocalCart]);

  const handleSplashLayout = useCallback(() => {
    void SplashScreen.hideAsync().catch(() => {});
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <SafeAreaProvider>
          <StatusBar style={showSplash || isDark ? "light" : "dark"} />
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
          {showSplash ? (
            <AnimatedSplash
              ready={isHydrated}
              onLayoutReady={handleSplashLayout}
              onFinish={handleSplashFinish}
            />
          ) : null}
        </SafeAreaProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
