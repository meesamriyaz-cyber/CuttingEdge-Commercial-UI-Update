import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchAdminOrder, updateOrderStatus } from "../../../api/adminOrders";
import {
  ArrowLeft,
  Package,
  Calendar,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  ShoppingBag,
  Loader2,
  AlertCircle,
  Users,
  Building2,
  Save,
  PackageCheck,
  Box,
} from "lucide-react";
import { Button } from "../../../components/ui";
import { getImageUrl } from "../../../utils/productImages";

const ORDER_STATUSES = [
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "PACKED", label: "Packed" },
  { value: "SHIPPED", label: "Shipped" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
];

const statusConfig = {
  PLACED: {
    label: "Placed",
    color:
      "border-[#145b7d]/25 bg-[#f4f6f8] text-[#145b7d] dark:border-amber-400/30 dark:bg-[#12273a]/75 dark:text-amber-300",
    icon: ShoppingBag,
  },
  PENDING: {
    label: "Pending",
    color:
      "border-slate-300/70 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-[#12273a] dark:text-slate-300",
    icon: Clock,
  },
  PROCESSING: {
    label: "Processing",
    color:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-300",
    icon: Package,
  },
  PACKED: {
    label: "Packed",
    color:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-300",
    icon: Box,
  },
  SHIPPED: {
    label: "Shipped",
    color:
      "border-amber-300/70 bg-amber-50 text-amber-400 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-300",
    icon: Truck,
  },
  DELIVERED: {
    label: "Delivered",
    color:
      "border-emerald-300/70 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:text-emerald-300",
    icon: CheckCircle,
  },
  CANCELLED: {
    label: "Cancelled",
    color:
      "border-red-300/70 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-300",
    icon: XCircle,
  },
};

const getStatusConfig = (status) =>
  statusConfig[status] || statusConfig.PENDING;

export default function AdminOrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  async function load() {
    setLoading(true);
    const data = await fetchAdminOrder(id);
    setOrder(data);
    setStatus(data.status);
    setLoading(false);
  }

  async function handleStatusChange() {
    setUpdating(true);
    await updateOrderStatus(id, status);
    setUpdating(false);
    load();
  }

  useEffect(() => {
    load();
  }, [id]);

  const getProductImage = (item) => getImageUrl(item.product?.images?.[0]);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center py-8">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#145b7d] dark:text-amber-400" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Loading order details...
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="py-6">
        <div className="spatial-glass mx-auto max-w-xl rounded-2xl p-8 text-center">
          <AlertCircle className="mx-auto mb-3 h-12 w-12 text-slate-400" />
          <h3 className="mb-2 text-lg font-semibold text-slate-900 dark:text-white">
            Order Not Found
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            The order you&apos;re looking for doesn&apos;t exist.
          </p>
          <Link
            to="/admin/orders"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#145b7d] hover:underline dark:text-amber-300"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  const currentStatus = getStatusConfig(order.status);
  const StatusIcon = currentStatus.icon;

  return (
    <div className="mx-auto max-w-4xl space-y-6 py-2">
      <Link
        to="/admin/orders"
        className="btn-spatial-secondary px-3.5 py-2 text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Orders
      </Link>

      {/* Header */}
      <div className="spatial-glass rounded-2xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Order ID
            </p>
            <h1 className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              #{order._id ? order._id.slice(-8).toUpperCase() : "N/A"}
            </h1>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold ${currentStatus.color}`}
          >
            <StatusIcon className="h-4 w-4" />
            {currentStatus.label}
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-slate-900/10 pt-5 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Order Date</p>
              <p className="font-medium tabular-nums text-slate-900 dark:text-slate-100">
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <CreditCard className="h-5 w-5 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Amount</p>
              <p className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                ₹{(order.totalAmount || order.total || 0).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Customer Info */}
        <div className="spatial-glass rounded-2xl p-6">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <Users className="h-5 w-5 text-slate-400" />
            Customer Information
          </h3>
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f4f6f8] text-[#145b7d] dark:bg-[#12273a]/75 dark:text-amber-300">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {order.user?.name || "—"}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {order.user?.email}
              </p>
            </div>
          </div>
          <div className="panel-muted flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200">
            {order.user?.clientType === "PRIVATE" ? (
              <>
                <ShoppingBag className="h-4 w-4 text-slate-400" />
                <span>Private Customer</span>
              </>
            ) : order.user?.clientType === "PUBLIC" ? (
              <>
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>Government Client</span>
              </>
            ) : (
              <span>—</span>
            )}
          </div>
        </div>

        {/* Update Status */}
        <div className="spatial-glass rounded-2xl p-6">
          <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
            <PackageCheck className="h-5 w-5 text-slate-400" />
            Update Order Status
          </h3>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="spatial-input mb-4"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <Button
            onClick={handleStatusChange}
            disabled={updating || status === order.status}
            className="w-full gap-2"
          >
            {updating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Status
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Order Items */}
      <div className="spatial-glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <Package className="h-5 w-5 text-slate-400" />
          Order Items
        </h3>
        <div className="space-y-3">
          {order.items?.map((item, index) => (
            <div key={index} className="panel-muted flex gap-4 p-4">
              <div className="shrink-0">
                {getProductImage(item) ? (
                  <img
                    src={getProductImage(item)}
                    alt={item.product?.name}
                    className="h-20 w-20 rounded-xl border border-slate-200 object-cover dark:border-white/10"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-slate-200 bg-white/70 dark:border-white/10 dark:bg-[#081521]">
                    <Package className="h-8 w-8 text-slate-400" />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="truncate font-semibold text-slate-900 dark:text-white">
                  {item.product?.name || "Product"}
                </h4>
                <p className="mt-1 text-sm tabular-nums text-slate-600 dark:text-slate-400">
                  Quantity: {item.quantity}
                </p>
                <p className="text-sm tabular-nums text-slate-600 dark:text-slate-400">
                  Price: ₹
                  {(item.priceAtOrder ?? item.price ?? 0).toLocaleString("en-IN")}
                </p>
              </div>

              <div className="text-right">
                <p className="font-semibold tabular-nums text-slate-900 dark:text-white">
                  ₹
                  {(
                    item.quantity * (item.priceAtOrder || item.price || 0)
                  ).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Shipping Address */}
      <div className="spatial-glass rounded-2xl p-6">
        <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
          <MapPin className="h-5 w-5 text-slate-400" />
          Shipping Address
        </h3>
        <div className="panel-muted p-4">
          <p className="font-medium text-slate-900 dark:text-white">
            {order.user?.name || "Customer"}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {order.shippingAddress || "No shipping address provided"}
          </p>
        </div>
      </div>
    </div>
  );
}
