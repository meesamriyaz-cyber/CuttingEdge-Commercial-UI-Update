import { useState, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import { cardHoverVariants } from "../utils/animations";

const DataTable = ({
  data,
  columns,
  onRowClick,
  isLoading,
  emptyMessage = "No data available",
  className = "",
  sortable = true,
  searchable = true,
  searchPlaceholder = "Search...",
  defaultSortField = null,
  defaultSortDirection = "asc",
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState(
    defaultSortField
      ? { key: defaultSortField, direction: defaultSortDirection }
      : null
  );

  // Handle sorting
  const handleSort = useCallback((field) => {
    setSortConfig((prevConfig) => {
      if (!prevConfig || prevConfig.key !== field) {
        return { key: field, direction: "asc" };
      }
      if (prevConfig.direction === "asc") {
        return { key: field, direction: "desc" };
      }
      return null;
    });
  }, []);

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;

    return data.filter((item) => {
      return columns.some((column) => {
        if (!column.searchable) return false;

        const value = column.accessor
          ? column.accessor(item)
          : item[column.key];
        if (value == null) return false;

        return String(value).toLowerCase().includes(searchTerm.toLowerCase());
      });
    });
  }, [data, searchTerm, columns]);

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortConfig || !sortable) return filteredData;

    return [...filteredData].sort((a, b) => {
      const aValue = sortConfig.accessor
        ? sortConfig.accessor(a)
        : a[sortConfig.key];
      const bValue = sortConfig.accessor
        ? sortConfig.accessor(b)
        : b[sortConfig.key];

      if (aValue == null && bValue == null) return 0;
      if (aValue == null) return 1;
      if (bValue == null) return -1;

      if (typeof aValue === "string" && typeof bValue === "string") {
        const comparison = aValue
          .toLowerCase()
          .localeCompare(bValue.toLowerCase());
        return sortConfig.direction === "asc" ? comparison : -comparison;
      }

      if (aValue < bValue) return sortConfig.direction === "asc" ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortConfig, sortable]);

  // Get sort icon
  const getSortIcon = (field) => {
    if (!sortConfig || sortConfig.key !== field) {
      return (
        <svg
          className="w-4 h-4 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
          />
        </svg>
      );
    }

    return sortConfig.direction === "asc" ? (
      <svg
        className="w-4 h-4 text-amber-700 dark:text-amber-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M5 15l7-7 7 7"
        />
      </svg>
    ) : (
      <svg
        className="w-4 h-4 text-amber-700 dark:text-amber-400"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M19 9l-7 7-7-7"
        />
      </svg>
    );
  };

  return (
    <div className={`overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10 ${className}`}>
      {/* Search Bar */}
      {searchable && (
        <div className="border-b border-slate-900/10 p-4 dark:border-white/10">
          <div className="relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
              <svg
                className="h-4 w-4 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              className="theme-input pl-10"
            />
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead className="bg-[#f4f6f8] dark:bg-[#081521]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`
                    tabular-nums-mono px-5 py-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400
                    ${
                      sortable && column.sortable !== false
                        ? "group cursor-pointer hover:text-slate-950 dark:hover:text-white"
                        : ""
                    }
                    ${column.className || ""}
                  `}
                  onClick={() =>
                    sortable &&
                    column.sortable !== false &&
                    handleSort(column.key)
                  }
                >
                  <div className="flex items-center gap-2">
                    {column.header}
                    {sortable &&
                      column.sortable !== false &&
                      getSortIcon(column.key)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-900/6 dark:divide-white/8">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center">
                  <div className="flex items-center justify-center gap-3">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950 border-t-transparent dark:border-amber-400 dark:border-t-transparent" />
                    <span className="text-sm text-slate-500 dark:text-slate-400">Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="p-8 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  {searchTerm
                    ? `No results found for "${searchTerm}"`
                    : emptyMessage}
                </td>
              </tr>
            ) : (
              sortedData.map((item, index) => (
                <motion.tr
                  key={item._id || index}
                  className={`
                    transition-colors duration-150 hover:bg-[#f4f6f8] dark:hover:bg-white/[0.03]
                    ${onRowClick ? "cursor-pointer" : ""}
                  `}
                  onClick={() => onRowClick && onRowClick(item)}
                  variants={cardHoverVariants}
                  whileHover="hover"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`px-5 py-4 tabular-nums text-slate-800 dark:text-slate-200 ${
                        column.cellClassName || ""
                      }`}
                    >
                      {column.render
                        ? column.render(item)
                        : column.accessor
                        ? column.accessor(item)
                        : item[column.key]}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-card-border">
        {isLoading ? (
          <div className="p-6 text-center">
            <div className="flex items-center justify-center gap-3">
              <div className="animate-spin h-5 w-5 border-b-2 border-amber-600 dark:border-amber-400 rounded-full" />
              <span className="text-text-muted">Loading data...</span>
            </div>
          </div>
        ) : sortedData.length === 0 ? (
          <div className="p-6 text-center text-text-muted">
            {searchTerm
              ? `No results found for "${searchTerm}"`
              : emptyMessage}
          </div>
        ) : (
          sortedData.map((item, index) => (
            <motion.div
              key={item._id || index}
              className={`
                p-4 theme-card
                ${onRowClick ? "cursor-pointer" : ""}
              `}
              onClick={() => onRowClick && onRowClick(item)}
              variants={cardHoverVariants}
              whileHover="hover"
            >
              <div className="space-y-3">
                {/* First row: ID and Status */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-text-muted">ID</span>
                    <div className="font-medium">
                      {columns.find(c => c.key === 'id')?.accessor ? 
                        columns.find(c => c.key === 'id').accessor(item) : 
                        item._id?.slice(-8).toUpperCase() || "N/A"}
                    </div>
                  </div>
                  <div>
                    {columns.find(c => c.key === 'status')?.render ? 
                      columns.find(c => c.key === 'status').render(item) : 
                      (item.status || "NEW").replace("_", " ")}
                  </div>
                </div>

                {/* Second row: Product and SKU */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-text-muted">Product</span>
                    <div className="font-medium">
                      {columns.find(c => c.key === 'product')?.accessor ? 
                        columns.find(c => c.key === 'product').accessor(item) : 
                        item.product?.name || "Product"}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted">SKU</span>
                    <div className="font-medium">
                      {columns.find(c => c.key === 'sku')?.accessor ? 
                        columns.find(c => c.key === 'sku').accessor(item) : 
                        item.product?.sku || "N/A"}
                    </div>
                  </div>
                </div>

                {/* Third row: Quantity and Date */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-text-muted">Quantity</span>
                    <div className="font-medium">
                      {columns.find(c => c.key === 'quantity')?.accessor ? 
                        columns.find(c => c.key === 'quantity').accessor(item) : 
                        item.quantity || 1}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-text-muted">Submitted</span>
                    <div className="font-medium">
                      {columns.find(c => c.key === 'createdAt')?.accessor ? 
                        columns.find(c => c.key === 'createdAt').accessor(item) : 
                        new Date(item.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-3 border-t border-card-border">
                  {columns.find(c => c.key === 'actions')?.render ? 
                    columns.find(c => c.key === 'actions').render(item) : 
                    null}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default DataTable;
