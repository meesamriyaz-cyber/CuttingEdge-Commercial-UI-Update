import { useEffect, useState } from "react";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import { useNavigate, Link } from "react-router-dom";
import {
  Package,
  Calendar,
  ChevronRight,
  ShoppingBag,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Loader2,
} from "lucide-react";
import { Button } from "../../components/ui";
import PageHeader from "../../components/PageHeader";
import { getImageUrl } from "../../utils/productImages";
import stageLaptopImg from "../../assets/images/editorial/stage_laptop.jpg";

const statusConfig = {
  PLACED: {
    label: "Order Placed",
    color: "text-[#145b7d] dark:text-amber-300",
    icon: ShoppingBag,
  },
  PROCESSING: {
    label: "Processing",
    color: "text-amber-700 dark:text-amber-400",
    icon: Clock,
  },
  SHIPPED: {
    label: "Shipped",
    color: "text-amber-400 dark:text-amber-300",
    icon: Truck,
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-emerald-700 dark:text-emerald-400",
    icon: CheckCircle,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-red-600 dark:text-red-400",
    icon: XCircle,
  },
};

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const getStatusConfig = (status) => statusConfig[status] || statusConfig.PLACED;

export default function MyOrders() {
  const { accessToken } = useAuthStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    fetch(`${API_URL}/orders/my`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
      .then(async (response) => {
        if (!response.ok) {
          if (response.status === 401) navigate("/login");
          throw new Error(`Failed to fetch orders: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error(err);
        setError(err.message);
        setOrders([]);
      })
      .finally(() => setLoading(false));
  }, [accessToken, navigate]);

  const getProductImage = (item) => getImageUrl(item.product?.images?.[0]);

  if (loading) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="flex min-h-screen items-center justify-center bg-page">
          <Loader2 className="h-8 w-8 animate-spin text-slate-950 dark:text-amber-400" />
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PRIVATE"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
            <XCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
            <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
              Error loading orders
            </h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{error}</p>
            <Button onClick={() => window.location.reload()} className="mt-6">
              Try Again
            </Button>
          </div>
        </div>
      </RoleGate>
    );
  }

  return (
    <RoleGate allow={["PRIVATE"]} showFallback>
      <div className="min-h-screen bg-page pb-20">
        <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
          <PageHeader
            variant="compact"
            eyebrow="Order history"
            title="My orders"
            description="Track active shipments, download GST invoices, and review past purchases."
            image={stageLaptopImg}
            rightSlot={
              <div className="rounded-2xl bg-white/[0.08] px-6 py-4 ring-1 ring-white/15">
                <p className="font-mono text-xs text-slate-300">Total orders</p>
                <p className="font-display tabular-nums-mono mt-1 text-3xl font-semibold text-white">
                  {orders.length}
                </p>
              </div>
            }
          />

          {orders.length === 0 ? (
            <div className="rounded-2xl bg-white p-14 text-center shadow-[0_18px_50px_-30px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 dark:bg-[#0c1d2c] dark:ring-white/10">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-[#f2f5f8] dark:bg-white/10">
                <Package className="h-9 w-9 text-slate-400" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                No orders yet
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Start shopping to see your order history here.
              </p>
              <Button onClick={() => navigate("/products")} className="mt-6 gap-2">
                <ShoppingBag className="h-4 w-4" />
                Start Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const status = getStatusConfig(order.status);
                const StatusIcon = status.icon;
                const firstItem = order.items?.[0];
                const firstImage = getProductImage(firstItem);
                const totalItems =
                  order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

                return (
                  <div
                    key={order._id}
                    className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_36px_-24px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 transition hover:shadow-[0_18px_46px_-24px_rgba(12,29,44,0.18)] dark:bg-[#0c1d2c] dark:ring-white/10"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-900/8 px-6 py-4 dark:border-white/10">
                      <div className="flex flex-wrap items-center gap-6 sm:gap-8">
                        <div>
                          <p className="font-mono text-xs text-slate-400">Order ID</p>
                          <p className="tabular-nums-mono mt-0.5 text-sm font-semibold text-slate-950 dark:text-white">
                            #{order._id.slice(-8).toUpperCase()}
                          </p>
                        </div>
                        <div>
                          <p className="font-mono text-xs text-slate-400">Placed on</p>
                          <div className="tabular-nums-mono mt-0.5 flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-200">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </div>
                        </div>
                        <div>
                          <p className="font-mono text-xs text-slate-400">Total</p>
                          <p className="tabular-nums-mono mt-0.5 text-sm font-semibold text-slate-950 dark:text-white">
                            {currencyFormatter.format(
                              order.pricing?.grandTotal || order.totalAmount || 0,
                            )}
                          </p>
                        </div>
                      </div>

                      <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${status.color}`}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {status.label}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="relative shrink-0">
                          {firstImage ? (
                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-[#f2f5f8] dark:bg-white/95">
                              <img
                                src={firstImage}
                                alt={firstItem?.product?.name || "Product"}
                                className="h-full w-full object-contain p-2.5"
                              />
                            </div>
                          ) : (
                            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-[#f2f5f8] dark:bg-white/10">
                              <Package className="h-9 w-9 text-slate-400" />
                            </div>
                          )}
                          {order.items?.length > 1 && (
                            <span className="tabular-nums-mono absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-slate-950 text-[11px] font-semibold text-white dark:bg-amber-500 dark:text-slate-950">
                              +{order.items.length - 1}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                            {firstItem?.product?.name || "Product"}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            {totalItems} item{totalItems !== 1 ? "s" : ""} in this order
                          </p>
                          {order.items && order.items.length > 0 && (
                            <p className="mt-2 truncate text-xs text-slate-400">
                              {order.items
                                .slice(0, 3)
                                .map((item) => `${item.quantity}x ${item.product?.name || "Item"}`)
                                .join(" · ")}
                            </p>
                          )}
                        </div>

                        <Link
                          to={`/orders/${order._id}`}
                          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#0c1d2c] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#145b7d] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
                        >
                          View Details
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </RoleGate>
  );
}
