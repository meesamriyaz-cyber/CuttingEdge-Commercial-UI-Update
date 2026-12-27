import { Plus, Minus, Trash, AlertTriangle } from "lucide-react";
import { getProductPrimaryImage } from "../../utils/productImages";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function CartItem({ item, onIncrease, onDecrease, onRemove }) {
  const { product, quantity } = item;
  const lowStock =
    typeof product?.stock === "number" &&
    product.stock > 0 &&
    product.stock <= 5;

  const outOfStock = typeof product?.stock === "number" && product.stock === 0;
  const maxStockReached =
    typeof product?.stock === "number" && quantity >= product.stock;

  return (
    <div className="rounded-2xl bg-white p-4 shadow-[0_12px_36px_-24px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 sm:p-5 dark:bg-[#0c1d2c] dark:ring-white/10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#f2f5f8] dark:bg-white/95">
            <img
              src={getProductPrimaryImage(product)}
              alt={product.name}
              className="h-full w-full object-contain p-3"
            />
          </div>

          <div className="min-w-0">
            <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              {product.name}
            </h3>
            <p className="tabular-nums-mono mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
              {currencyFormatter.format(product.price || 0)}
            </p>

            {lowStock && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400">
                <AlertTriangle size={12} />
                Only {product.stock} left in stock
              </p>
            )}

            {outOfStock && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertTriangle size={12} />
                Out of stock
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#f4f6f8] p-1 ring-1 ring-slate-900/8 dark:bg-white/[0.06] dark:ring-white/10">
            <button
              onClick={onDecrease}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-xs transition hover:bg-amber-500 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#0c1d2c] dark:text-white dark:hover:bg-amber-500 dark:hover:text-slate-950"
            >
              <Minus size={14} />
            </button>

            <span className="tabular-nums-mono min-w-[2rem] text-center text-sm font-semibold text-slate-950 dark:text-white">
              {quantity}
            </span>

            <button
              onClick={onIncrease}
              disabled={outOfStock || maxStockReached}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-xs transition hover:bg-amber-500 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#0c1d2c] dark:text-white dark:hover:bg-amber-500 dark:hover:text-slate-950"
            >
              <Plus size={14} />
            </button>
          </div>

          <button
            onClick={onRemove}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 ring-1 ring-red-200 transition hover:bg-red-600 hover:text-white dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900/50 dark:hover:bg-red-600 dark:hover:text-white"
          >
            <Trash size={13} />
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}
