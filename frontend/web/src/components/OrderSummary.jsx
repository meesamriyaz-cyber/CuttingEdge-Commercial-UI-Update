import { useCartStore } from "../store/cartStore";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function OrderSummary({ deliveryCharge = 0, distanceKm }) {
  const { pricing } = useCartStore();

  const {
    baseAmount = 0,
    discountAmount = 0,
    cgst = 0,
    sgst = 0,
    totalTax = 0,
    grandTotal = 0,
  } = pricing || {};

  const totalPayable = grandTotal + deliveryCharge;

  return (
    <div className="space-y-5 rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
      <div>
        <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
          Order Summary
        </h3>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Pricing and GST breakdown for this order.
        </p>
      </div>

      <div className="space-y-3">
        <Row label="Price (incl. GST)" value={grandTotal} />
        <Row label="Taxable value" value={baseAmount} subtle />

        {discountAmount > 0 && (
          <Row label="Coupon discount" value={-discountAmount} highlight />
        )}

        <Row label="CGST @ 9%" value={cgst} />
        <Row label="SGST @ 9%" value={sgst} />

        <div className="border-t border-slate-900/10 pt-3 dark:border-white/10">
          <Row label="Total tax" value={totalTax} />
        </div>

        {deliveryCharge > 0 && (
          <div className="border-t border-slate-900/10 pt-3 dark:border-white/10">
            <Row
              label={
                distanceKm != null
                  ? `Delivery charge (${distanceKm} km)`
                  : "Delivery charge"
              }
              value={deliveryCharge}
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Orders below ₹1,000 incur delivery charges based on distance.
            </p>
          </div>
        )}

        <div className="rounded-2xl bg-gradient-to-r from-[#0c1d2c] to-[#122a3e] px-5 py-4 text-white dark:bg-amber-500 dark:from-amber-500 dark:to-amber-400 dark:text-slate-950">
          <Row label="Amount payable" value={totalPayable} primary />
        </div>
      </div>

      <p className="text-[11px] text-slate-400">
        GST is calculated as per Indian tax regulations.
      </p>
    </div>
  );
}

function Row({ label, value, highlight, primary, subtle }) {
  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <span
        className={
          primary
            ? "font-display font-bold text-white dark:text-slate-950"
            : highlight
              ? "text-emerald-600 dark:text-emerald-400"
              : subtle
                ? "text-slate-400 dark:text-slate-500"
                : "text-slate-600 dark:text-slate-300"
        }
      >
        {label}
      </span>
      <span
        className={`tabular-nums-mono ${
          primary
            ? "text-base font-bold text-white dark:text-slate-950"
            : "font-semibold text-slate-950 dark:text-white"
        }`}
      >
        {currencyFormatter.format(typeof value === "number" && !Number.isNaN(value) ? value : 0)}
      </span>
    </div>
  );
}
