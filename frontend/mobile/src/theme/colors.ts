export const palette = {
  dark: {
    bg: "#050911",
    surface: "#0D1522",
    surfaceElevated: "#142033",
    border: "rgba(255,255,255,0.10)",
    text: "#F4F6FA",
    muted: "#94A3B8",
    accent: "#38BDF8",
    accentText: "#04101A",
    amber: "#F59E0B",
    danger: "#EF4444",
    success: "#10B981",
  },
  light: {
    bg: "#F8FAFC",
    surface: "#FFFFFF",
    surfaceElevated: "#F1F5F9",
    border: "#E2E8F0",
    text: "#0F172A",
    muted: "#475569",
    accent: "#0F4C61",
    accentText: "#FFFFFF",
    amber: "#B45309",
    danger: "#DC2626",
    success: "#059669",
  },
};

export function usePalette(scheme: "light" | "dark" | null | undefined) {
  return scheme === "light" ? palette.light : palette.dark;
}
