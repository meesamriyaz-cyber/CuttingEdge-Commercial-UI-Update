import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import { fetchAddresses } from "../../api/addresses";
import {
  ArrowLeft,
  Package,
  Calendar,
  MapPin,
  CreditCard,
  Download,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  ShoppingBag,
  Loader2,
  AlertCircle,
  Receipt,
} from "lucide-react";
import { Button } from "../../components/ui";
import { getImageUrl } from "../../utils/productImages";

const statusConfig = {
  PLACED: {
    label: "Order Placed",
    color: "text-amber-400",
    icon: ShoppingBag,
    description: "Your order has been received and is being processed.",
  },
  PROCESSING: {
    label: "Processing",
    color: "text-amber-400",
    icon: Clock,
    description: "Your order is being prepared for shipment.",
  },
  SHIPPED: {
    label: "Shipped",
    color: "text-amber-300",
    icon: Truck,
    description: "Your order has been shipped and is on its way.",
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-emerald-400",
    icon: CheckCircle,
    description: "Your order has been delivered successfully.",
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-red-400",
    icon: XCircle,
    description: "This order has been cancelled.",
  },
};

const paymentStatusConfig = {
  PENDING: { label: "Payment Pending", color: "text-amber-400" },
  PAID: { label: "Paid", color: "text-emerald-400" },
  FAILED: { label: "Payment Failed", color: "text-red-400" },
};

const getAccessToken = () => {
  try {
    const storeToken = useAuthStore.getState().accessToken;
    if (storeToken) return storeToken;
  } catch (e) {
    if (import.meta.env.DEV) {
      console.warn("[OrderDetails] Could not read from auth store:", e);
    }
  }

  try {
    const session = JSON.parse(localStorage.getItem("session") || "null");
    return session?.accessToken || null;
  } catch {
    return null;
  }
};

export default function OrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fallbackAddress, setFallbackAddress] = useState(null);

  useEffect(() => {
    const loadOrder = async () => {
      const token = getAccessToken();

      if (!token) {
        setError("Authentication required. Please log in.");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/orders/${id}`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
          cache: "no-store",
        });
        const data = await res.json();

        if (res.status === 401) {
          localStorage.removeItem("session");
          try {
            useAuthStore.getState().logout();
          } catch (e) {
            if (import.meta.env.DEV) {
              console.error("[OrderDetails] Failed to logout:", e);
            }
          }
          window.location.href = "/login?expired=true";
          return;
        }

        if (!res.ok) throw new Error(data.message || "Failed to fetch order");
        setOrder(data);
      } catch (err) {
        setError(err.message || "Failed to load order details");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id]);

  useEffect(() => {
    if (!order || order.shippingAddress) return;

    const token = getAccessToken();
    if (!token) return;

    fetchAddresses()
      .then((data) => {
        const addresses = data.addresses || [];
        const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
        if (defaultAddr) {
          const formatted = `${defaultAddr.label}: ${defaultAddr.street}, ${defaultAddr.city}, ${defaultAddr.state} - ${defaultAddr.pincode}, Phone: ${defaultAddr.phone}`;
          setFallbackAddress(formatted);
        }
      })
      .catch((err) => {
        if (import.meta.env.DEV) {
          console.error("Failed to fetch fallback address:", err);
        }
      });
  }, [order]);

  const getProductImage = (item) => getImageUrl(item.product?.images?.[0]);

  function buildInvoice(order) {
    return {
      invoiceNo: `INV-${order._id.slice(-6).toUpperCase()}`,
      invoiceDate: new Date(order.createdAt).toLocaleDateString(),
      seller: {
        name: "Cutting Edge Enterprises",
        address: "Doulatabad, Srinagar, J&K, India - 190003",
        gstin: "01CYSPA5416L1ZF",
      },
      buyer: {
        name: order.user?.name || "Customer",
        address: order.shippingAddress || fallbackAddress || "India",
      },
      items: order.items.map((item) => ({
        name: item.product.name,
        hsn: item.product.hsn || "8471",
        quantity: item.quantity,
        unitPrice: item.priceAtOrder,
        total: item.quantity * item.priceAtOrder,
      })),
      pricing: order.pricing,
    };
  }

  if (loading) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="flex min-h-screen items-center justify-center bg-page">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-slate-950 dark:text-amber-400" />
            <p className="text-sm text-slate-500">Loading order details...</p>
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
            <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
            <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Error
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Button onClick={() => window.location.reload()}>Try Again</Button>
              <Button variant="secondary" onClick={() => navigate("/orders")}>
                Back to Orders
              </Button>
            </div>
          </div>
        </div>
      </RoleGate>
    );
  }

  if (!order) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
            <Package className="mx-auto mb-3 h-10 w-10 text-slate-400" />
            <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Order Not Found
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              The order you&apos;re looking for doesn&apos;t exist.
            </p>
            <Button variant="secondary" onClick={() => navigate("/orders")} className="mt-6 gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Orders
            </Button>
          </div>
        </div>
      </RoleGate>
    );
  }

  const status = statusConfig[order.status] || statusConfig.PLACED;
  const StatusIcon = status.icon;
  const paymentStatus =
    paymentStatusConfig[order.paymentStatus] || paymentStatusConfig.PENDING;

  return (
    <RoleGate allow={["PRIVATE"]} showFallback>
      <div className="min-h-screen bg-page px-4 py-8 sm:px-6 lg:py-12">
        <div className="mx-auto max-w-5xl space-y-6">
          <button
            onClick={() => navigate("/orders")}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-900/8 transition hover:bg-[#0c1d2c] hover:text-white dark:bg-[#0c1d2c] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-amber-500 dark:hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </button>

          {/* Dal-Slate Order Hero */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-6 text-white shadow-[0_22px_50px_-28px_rgba(12,29,44,0.45)] ring-1 ring-white/10 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-5">
              <div>
                <p className="font-mono text-xs text-amber-300">Order reference</p>
                <h1 className="font-display tabular-nums-mono mt-1 text-3xl font-semibold text-white">
                  #{order._id.slice(-8).toUpperCase()}
                </h1>
                <div className={`mt-3 inline-flex items-center gap-2 text-sm font-semibold ${status.color}`}>
                  <StatusIcon className="h-4 w-4" />
                  {status.label}
                  <span className="font-normal text-slate-300">· {status.description}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={() =>
                    navigate(`/orders/${order._id}/invoice`, {
                      state: { invoice: buildInvoice(order) },
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white hover:text-slate-950"
                >
                  <Receipt className="h-4 w-4" />
                  View Invoice
                </button>
                <button
                  onClick={() =>
                    navigate(`/orders/${order._id}/invoice`, {
                      state: { invoice: buildInvoice(order) },
                    })
                  }
                  className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-8 border-t border-white/10 pt-5 text-sm">
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="font-mono text-xs text-slate-400">Order date</p>
                  <p className="tabular-nums-mono font-medium text-white">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <CreditCard className="h-4 w-4 text-slate-400" />
                <div>
                  <p className="font-mono text-xs text-slate-400">Payment</p>
                  <p className={`font-semibold ${paymentStatus.color}`}>
                    {paymentStatus.label}
                  </p>
                </div>
              </div>
            </div>
            <div className="khatamband-divider absolute inset-x-0 bottom-0 opacity-85" />
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-6 md:col-span-2">
              <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <h2 className="font-display mb-5 flex items-center gap-2 text-lg font-semibold text-slate-950 dark:text-white">
                  <Package className="h-5 w-5 text-slate-400" />
                  Order Items
                </h2>
                <div className="divide-y divide-slate-900/10 dark:divide-white/10">
                  {order.items.map((item, index) => (
                    <div key={index} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#f2f5f8] dark:bg-white/95">
                        {getProductImage(item) ? (
                          <img
                            src={getProductImage(item)}
                            alt={item.product?.name}
                            className="h-full w-full object-contain p-2"
                          />
                        ) : (
                          <Package className="h-8 w-8 text-slate-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="font-display truncate font-semibold text-slate-950 dark:text-white">
                          {item.product?.name || "Product"}
                        </h3>
                        <p className="tabular-nums-mono mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Qty {item.quantity} × ₹{item.priceAtOrder?.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <p className="tabular-nums-mono shrink-0 font-semibold text-slate-950 dark:text-white">
                        ₹{(item.quantity * item.priceAtOrder)?.toLocaleString("en-IN")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <h2 className="font-display mb-4 flex flex-wrap items-center gap-2 text-lg font-semibold text-slate-950 dark:text-white">
                  <MapPin className="h-5 w-5 text-slate-400" />
                  Shipping Address
                  {fallbackAddress && (
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                      (Auto-filled from profile)
                    </span>
                  )}
                </h2>
                <div className="rounded-2xl bg-[#f4f6f8] p-4 dark:bg-[#081521]">
                  <p className="font-semibold text-slate-950 dark:text-white">
                    {order.user?.name || "Customer"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {order.shippingAddress || fallbackAddress || "No shipping address provided"}
                  </p>
                </div>
              </div>
            </div>

            <div className="md:col-span-1">
              <div className="sticky top-24 rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
                <h2 className="font-display mb-5 text-lg font-semibold text-slate-950 dark:text-white">
                  Order Summary
                </h2>

                {order.pricing ? (
                  <div className="tabular-nums-mono space-y-3 text-sm">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Subtotal</span>
                      <span>₹{order.pricing.taxableAmount?.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>CGST (9%)</span>
                      <span>₹{order.pricing.cgst?.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>SGST (9%)</span>
                      <span>₹{order.pricing.sgst?.toLocaleString("en-IN")}</span>
                    </div>
                    {order.pricing.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 dark:text-emerald-400">
                        <span>Discount</span>
                        <span>-₹{order.pricing.discountAmount?.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="mt-4 flex justify-between rounded-2xl bg-gradient-to-r from-[#0c1d2c] to-[#12273a] px-4 py-3 text-base font-semibold text-white dark:bg-amber-500 dark:from-amber-500 dark:to-amber-500 dark:text-slate-950">
                      <span>Total</span>
                      <span>₹{order.pricing.grandTotal?.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                ) : (
                  <div className="tabular-nums-mono space-y-3 text-sm">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>Subtotal</span>
                      <span>₹{order.totalAmount?.toLocaleString("en-IN")}</span>
                    </div>
                    <div className="mt-4 flex justify-between rounded-2xl bg-gradient-to-r from-[#0c1d2c] to-[#12273a] px-4 py-3 text-base font-semibold text-white dark:bg-amber-500 dark:from-amber-500 dark:to-amber-500 dark:text-slate-950">
                      <span>Total</span>
                      <span>₹{order.totalAmount?.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                )}

                <p className="tabular-nums-mono mt-5 text-center text-[11px] text-slate-400">
                  Order #{order._id.slice(-8).toUpperCase()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}
