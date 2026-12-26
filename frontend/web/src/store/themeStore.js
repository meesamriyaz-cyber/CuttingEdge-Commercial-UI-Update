import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: "dark", // 'light' | 'dark' | 'system'
      isDark: true,

      setTheme: (theme) => {
        const systemPrefersDark = window.matchMedia(
          "(prefers-color-scheme: dark)"
        ).matches;

        let isDarkMode = false;

        if (theme === "system") {
          isDarkMode = systemPrefersDark;
        } else {
          isDarkMode = theme === "dark";
        }

        // Update HTML class
        const html = document.documentElement;
        if (isDarkMode) {
          html.classList.add("dark");
        } else {
          html.classList.remove("dark");
        }

        set({ theme, isDark: isDarkMode });
      },

      toggleTheme: () => {
        const { isDark } = get();
        const newTheme = isDark ? "light" : "dark";
        get().setTheme(newTheme);
      },

      // Initialize theme on mount
      initTheme: () => {
        try {
          const stored = localStorage.getItem("theme-storage");
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed && parsed.theme) {
              get().setTheme(parsed.theme);
              return;
            }
            if (parsed && parsed.state && parsed.state.theme) {
              get().setTheme(parsed.state.theme);
              return;
            }
          }
        } catch {
          // ignore
        }
        get().setTheme("dark");
      },
    }),
    {
      name: "theme-storage",
      partialize: (state) => ({ theme: state.theme }),
    }
  )
);
