import { GST_RATE } from "./constants.js";

/**
 * Pure GST-inclusive reverse calculation shared by web and mobile carts.
 * Coupons apply strictly to the pre-tax (taxable) amount.
 */
export function calculateCartPricing(items = [], coupon = null) {
  if (!Array.isArray(items) || items.length === 0) {
    return {
      baseAmount: 0,
      discountAmount: 0,
      taxableAmount: 0,
      cgst: 0,
      sgst: 0,
      totalTax: 0,
      grandTotal: 0,
    };
  }

  const inclusiveTotal = items.reduce(
    (sum, item) => sum + Number(item?.quantity || 0) * Number(item?.product?.price || 0),
    0,
  );

  const taxableAmount = inclusiveTotal / (1 + GST_RATE);

  let discountAmount = 0;
  let discountedTaxable = taxableAmount;

  const discountPercent = Number(coupon?.discountPercent || 0);
  if (discountPercent > 0) {
    discountAmount = (taxableAmount * discountPercent) / 100;
    discountedTaxable = taxableAmount - discountAmount;
  }

  const discountedTax = discountedTaxable * GST_RATE;
  const grandTotal = discountedTaxable + discountedTax;

  return {
    baseAmount: taxableAmount,
    discountAmount,
    taxableAmount: discountedTaxable,
    cgst: discountedTax / 2,
    sgst: discountedTax / 2,
    totalTax: discountedTax,
    grandTotal,
  };
}

/**
 * Format INR amounts consistently across web and React Native runtimes.
 */
export function formatINR(amount, options = {}) {
  const num = Number(amount || 0);
  const { minimumFractionDigits = 0, maximumFractionDigits = 2 } = options;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(num);
  } catch {
    return `₹${num.toFixed(maximumFractionDigits)}`;
  }
}
