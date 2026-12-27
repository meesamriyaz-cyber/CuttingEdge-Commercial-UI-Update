import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppDrawer } from "@/components/AppDrawer";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { useAppTheme } from "@/theme/colors";

export default function RootLayout() {
  const { colors, isDark } = useAppTheme();
  const hydrate = useAuthStore((s) => s.hydrate);
  const hydrateTheme = useUIStore((s) => s.hydrateTheme);

  useEffect(() => {
    void hydrateTheme();
    void hydrate();
  }, [hydrate, hydrateTheme]);

  return (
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
  );
}
