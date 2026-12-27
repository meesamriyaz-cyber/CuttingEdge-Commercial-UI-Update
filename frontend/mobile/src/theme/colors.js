import { useColorScheme } from "react-native";
import { useUIStore } from "@/store/uiStore";

export const palette = {
  dark: {
    mode: "dark",
    bg: "#070B12",
    surface: "#101722",
    surfaceElevated: "#182231",
    surfaceGlass: "rgba(16, 23, 34, 0.92)",
    scrim: "rgba(3, 6, 12, 0.72)",
    border: "rgba(255, 255, 255, 0.08)",
    borderStrong: "rgba(255, 255, 255, 0.14)",
    text: "#F5F7FA",
    textSecondary: "#B8C4D4",
    muted: "#8292A8",
    accent: "#38BDF8",
    accentSoft: "rgba(56, 189, 248, 0.14)",
    accentText: "#05131E",
    amber: "#F5B041",
    amberSoft: "rgba(245, 176, 65, 0.14)",
    danger: "#F87171",
    dangerSoft: "rgba(248, 113, 113, 0.14)",
    success: "#22C55E",
    successSoft: "rgba(34, 197, 94, 0.14)",
    shimmerBase: "#131C2B",
    shimmerHighlight: "#1E2A3F",
  },
  light: {
    mode: "light",
    bg: "#F6F8FB",
    surface: "#FFFFFF",
    surfaceElevated: "#EEF2F7",
    surfaceGlass: "rgba(255, 255, 255, 0.94)",
    scrim: "rgba(11, 18, 32, 0.44)",
    border: "rgba(15, 23, 42, 0.08)",
    borderStrong: "rgba(15, 23, 42, 0.14)",
    text: "#0B1220",
    textSecondary: "#334155",
    muted: "#64748B",
    accent: "#0369A1",
    accentSoft: "rgba(3, 105, 161, 0.10)",
    accentText: "#FFFFFF",
    amber: "#B45309",
    amberSoft: "rgba(180, 83, 9, 0.10)",
    danger: "#DC2626",
    dangerSoft: "rgba(220, 38, 38, 0.10)",
    success: "#059669",
    successSoft: "rgba(5, 150, 105, 0.10)",
    shimmerBase: "#E9EEF5",
    shimmerHighlight: "#F4F7FB",
  },
};

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};

export function usePalette(scheme) {
  return scheme === "light" ? palette.light : palette.dark;
}

export function useAppTheme() {
  const systemScheme = useColorScheme();
  const themeMode = useUIStore((s) => s.themeMode);
  const resolvedScheme =
    themeMode === "system" ? (systemScheme === "light" ? "light" : "dark") : themeMode;
  return {
    colors: palette[resolvedScheme],
    scheme: resolvedScheme,
    isDark: resolvedScheme === "dark",
    themeMode,
  };
}
