import { useState } from "react";
import { useThemeStore } from "../store/themeStore";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { themeToggleVariants } from "../utils/animations";

export default function ThemeToggle({ overlay = false }) {
  const { theme, setTheme } = useThemeStore();
  const [isOpen, setIsOpen] = useState(false);

  const themes = [
    { key: "dark", name: "Dal Night", icon: Moon },
    { key: "light", name: "Himalayan Snow", icon: Sun },
    { key: "system", name: "System", icon: Monitor },
  ];

  const currentTheme = themes.find((t) => t.key === theme) || themes[0];
  const CurrentIcon = currentTheme.icon;

  return (
    <div className="relative">
      <Motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex h-9 w-9 items-center justify-center rounded-lg border backdrop-blur-md transition-colors ${
          overlay
            ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
            : "border-slate-900/12 bg-white/85 text-slate-700 hover:border-amber-500/50 hover:text-amber-700 dark:border-white/10 dark:bg-[#0c1d2c]/85 dark:text-slate-200 dark:hover:border-amber-400/40 dark:hover:text-amber-300"
        }`}
        aria-label="Toggle theme"
        title="Switch theme"
        variants={themeToggleVariants}
        whileHover="hover"
        whileTap="tap"
      >
        <Motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25, ease: "easeInOut" }}
        >
          <CurrentIcon className="h-4 w-4" />
        </Motion.div>
      </Motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <Motion.div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            />

            <Motion.div
              className="absolute right-0 mt-2 w-48 overflow-hidden rounded-xl border border-slate-900/12 bg-white/95 p-1.5 shadow-2xl backdrop-blur-xl z-50 dark:border-white/10 dark:bg-[#0c1d2c]/95"
              initial={{ opacity: 0, scale: 0.96, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {themes.map((item) => {
                const Icon = item.icon;
                const active = theme === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => {
                      setTheme(item.key);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-amber-50 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300"
                        : "text-slate-700 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/5"
                    }`}
                  >
                    <Icon size={15} />
                    <span className="whitespace-nowrap">{item.name}</span>
                    {active && <Check className="ml-auto h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </Motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
