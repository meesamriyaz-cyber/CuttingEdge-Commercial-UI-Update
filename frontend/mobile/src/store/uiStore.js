import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const THEME_KEY = "ce_theme_mode";

export const useUIStore = create((set) => ({
  drawerOpen: false,
  themeMode: "dark",
  themeLoaded: false,

  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
  toggleDrawer: () => set((s) => ({ drawerOpen: !s.drawerOpen })),

  hydrateTheme: async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark" || saved === "system") {
        set({ themeMode: saved, themeLoaded: true });
        return;
      }
    } catch {
      // Ignore storage read errors
    }
    set({ themeLoaded: true });
  },

  setThemeMode: async (mode) => {
    set({ themeMode: mode });
    try {
      await AsyncStorage.setItem(THEME_KEY, mode);
    } catch {
      // Ignore storage write errors
    }
  },
}));
