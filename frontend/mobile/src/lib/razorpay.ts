import { apiRequest } from "@/lib/api";

export interface ShippingAddressInput {
  label?: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
}

export interface RazorpayOrderResponse {
  key: string;
  razorpayOrderId: string;
  orderId: string;
  amount: number;
  deliveryCharge: number;
  distanceKm: number;
  grandTotal: number;
}

export interface PaymentStatusResponse {
  orderId: string;
  status: string;
  paymentStatus: "PENDING" | "PAID" | "FAILED";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  grandTotal?: number;
  updatedAt?: string;
}

interface RazorpayNativeModule {
  open: (options: Record<string, any>) => Promise<{
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }>;
}

function getNativeRazorpay(): RazorpayNativeModule | null {
  try {
    // Loaded lazily so Expo Go doesn't crash at boot; linked natively in EAS Development Builds.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require("react-native-razorpay");
    return mod?.default || mod || null;
  } catch {
    return null;
  }
}

export function isNativeRazorpayAvailable(): boolean {
  return Boolean(getNativeRazorpay()?.open);
}

/**
 * Polls the authoritative backend order payment status.
 * Critical on mobile when users switch out to UPI/GPay/PhonePe and the OS suspends the app.
 */
export async function pollPaymentStatus(
  orderId: string,
  attempts = 4,
  delayMs = 2000,
): Promise<PaymentStatusResponse> {
  let last: PaymentStatusResponse | null = null;
  for (let i = 0; i < attempts; i += 1) {
    last = (await apiRequest(`/payments/razorpay/status/${orderId}`)) as PaymentStatusResponse;
    if (last.paymentStatus === "PAID" || last.paymentStatus === "FAILED") {
      return last;
    }
    if (i < attempts - 1) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  return last as PaymentStatusResponse;
}

/**
 * Full Razorpay native checkout flow:
 * 1. Creates server-authoritative Razorpay + PENDING DB order
 * 2. Opens native Razorpay SDK (UPI/Cards/Netbanking)
 * 3. Verifies signature on backend (with status reconciliation fallback if app-switch interrupted)
 */
export async function checkoutWithRazorpay({
  pincode,
  shippingAddress,
  userName,
  userEmail,
}: {
  pincode: string;
  shippingAddress: ShippingAddressInput;
  userName?: string;
  userEmail?: string;
}): Promise<{ orderId: string; status: "PAID" | "PENDING" }> {
  const sdk = getNativeRazorpay();
  if (!sdk?.open) {
    throw new Error(
      "Razorpay native checkout requires an EAS Development Build. Use Place Order or run eas build --profile development.",
    );
  }

  const orderPayload = (await apiRequest("/payments/razorpay/create-order", {
    method: "POST",
    body: { pincode },
  })) as RazorpayOrderResponse;

  if (!orderPayload?.key || !orderPayload?.razorpayOrderId) {
    throw new Error("Could not initialize Razorpay checkout.");
  }

  try {
    const payment = await sdk.open({
      description: "Cutting Edge Enterprises Order",
      currency: "INR",
      key: orderPayload.key,
      amount: orderPayload.amount,
      name: "Cutting Edge Enterprises",
      order_id: orderPayload.razorpayOrderId,
      prefill: {
        name: userName || "",
        email: userEmail || "",
        contact: shippingAddress.phone || "",
      },
      theme: { color: "#0F4C61" },
    });

    await apiRequest("/payments/razorpay/verify", {
      method: "POST",
      body: {
        razorpay_order_id: payment.razorpay_order_id || orderPayload.razorpayOrderId,
        razorpay_payment_id: payment.razorpay_payment_id,
        razorpay_signature: payment.razorpay_signature,
        shippingAddress,
      },
    });

    return { orderId: orderPayload.orderId, status: "PAID" };
  } catch (err: any) {
    // Before marking FAILED, reconcile against webhook/server state (handles UPI app-switch interruptions).
    try {
      const reconciled = await pollPaymentStatus(orderPayload.orderId, 2, 1500);
      if (reconciled?.paymentStatus === "PAID") {
        return { orderId: orderPayload.orderId, status: "PAID" };
      }
    } catch {
      // Ignore reconciliation network errors and report failure below
    }

    try {
      await apiRequest("/payments/razorpay/failure", {
        method: "POST",
        body: {
          razorpay_order_id: orderPayload.razorpayOrderId,
          error: {
            description: err?.description || err?.message || "Payment cancelled or failed",
          },
        },
      });
    } catch {
      // Non-fatal
    }

    throw new Error(
      err?.description || err?.message || "Payment was cancelled or could not be completed.",
    );
  }
}
