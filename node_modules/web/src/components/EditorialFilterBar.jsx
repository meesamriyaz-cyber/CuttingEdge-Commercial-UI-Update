import { motion as Motion } from "framer-motion";
import { Search, X } from "lucide-react";

/**
 * Shared architectural command bar for catalogue & service listing pages.
 * Replaces puffy rounded-full pills with crisp hairline rules, underline tabs,
 * and quiet mono metadata matching the Dal-Slate landing page language.
 */
export default function EditorialFilterBar({
  tabs,
  activeTab,
  onTabChange,
  layoutId = "editorial-tab-underline",
  searchValue,
  onSearchChange,
  searchPlaceholder = "Search...",
  sortValue,
  onSortChange,
  sortOptions,
  countLabel,
  rightActions,
}) {
  return (
    <div className="border-y border-slate-900/12 dark:border-white/12">
      {/* Top row: hairline search + sort / count / view switch */}
      <div className="flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full border-0 bg-transparent py-1.5 pl-7 pr-8 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:ring-0 dark:text-white dark:placeholder:text-slate-500"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-slate-400 transition-colors hover:text-slate-950 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end md:gap-6">
          {countLabel && (
            <span className="tabular-nums-mono text-xs text-slate-500 dark:text-slate-400">
              {countLabel}
            </span>
          )}

          {sortOptions && sortOptions.length > 0 && (
            <div className="flex items-center gap-2 border-l border-slate-900/12 pl-4 dark:border-white/12">
              <span className="font-mono text-[11px] text-slate-400">Sort</span>
              <select
                value={sortValue}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Sort listings"
                className="cursor-pointer border-0 bg-transparent pr-5 text-sm font-medium text-slate-900 focus:outline-none dark:bg-[#08121b] dark:text-white"
              >
                {sortOptions.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                    className="bg-white text-slate-900 dark:bg-[#0c1d2c] dark:text-white"
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {rightActions && (
            <div className="flex items-center gap-1 border-l border-slate-900/12 pl-4 dark:border-white/12">
              {rightActions}
            </div>
          )}
        </div>
      </div>

      {/* Bottom row: clean underline tabs (zero pill soup) */}
      {tabs && tabs.length > 0 && (
        <div className="border-t border-slate-900/10 dark:border-white/8">
          <div
            role="tablist"
            className="flex items-center gap-6 overflow-x-auto sm:gap-7"
          >
            {tabs.map((tab) => {
              const isActive = activeTab === tab.value;
              return (
                <button
                  key={tab.value}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => onTabChange(tab.value)}
                  className={`relative shrink-0 whitespace-nowrap py-3.5 text-sm transition-colors ${
                    isActive
                      ? "font-semibold text-slate-950 dark:text-white"
                      : "font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count != null && (
                    <span
                      className={`ml-1.5 tabular-nums-mono text-[11px] ${
                        isActive
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                  {isActive && (
                    <Motion.span
                      layoutId={layoutId}
                      transition={{ type: "spring", stiffness: 420, damping: 36 }}
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-600 dark:bg-amber-400"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
