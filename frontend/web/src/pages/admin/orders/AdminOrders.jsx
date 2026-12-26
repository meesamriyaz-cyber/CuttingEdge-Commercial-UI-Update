import { useEffect, useState } from "react";
import { fetchAdminOrders } from "../../../api/adminOrders";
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
  Users,
  Filter,
  Search,
  TrendingUp,
  Building2,
} from "lucide-react";
import { Button } from "../../../components/ui";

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
    icon: Clock,
  },
  PACKED: {
    label: "Packed",
    color:
      "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-300",
    icon: Package,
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

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");

  async function load() {
    setLoading(true);
    const data = await fetchAdminOrders();
    setOrders(Array.isArray(data) ? data : data.orders || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const totalOrders = orders.length;
  const totalRevenue = orders.reduce(
    (sum, order) => sum + (order.totalAmount || order.total || 0),
    0,
  );
  const pendingOrders = orders.filter(
    (o) => o.status === "PENDING" || o.status === "PROCESSING",
  ).length;
  const deliveredOrders = orders.filter((o) => o.status === "DELIVERED").length;

  const filteredOrders = orders.filter((order) => {
    const matchesSearch =
      order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "ALL" || order.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center py-8">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#145b7d] dark:text-amber-400" />
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Loading orders...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-2">
      <div>
        <span className="signal-chip">Admin Orders</span>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          All Orders
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage and track all customer orders
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="spatial-glass rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#f4f6f8] text-[#145b7d] dark:bg-[#12273a]/75 dark:text-amber-300">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {totalOrders}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Orders
              </p>
            </div>
          </div>
        </div>

        <div className="spatial-glass rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-300">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Total Revenue
              </p>
            </div>
          </div>
        </div>

        <div className="spatial-glass rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/35 dark:text-amber-300">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {pendingOrders}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pending
              </p>
            </div>
          </div>
        </div>

        <div className="spatial-glass rounded-xl p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/35 dark:text-emerald-300">
              <CheckCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {deliveredOrders}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Delivered
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="spatial-glass flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by customer, order ID, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="spatial-input pl-10"
          />
        </div>
        <div className="flex items-center gap-2 sm:w-auto">
          <Filter className="h-4 w-4 shrink-0 text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="spatial-input sm:w-44"
          >
            <option value="ALL">All Status</option>
            {Object.keys(statusConfig).map((status) => (
              <option key={status} value={status}>
                {statusConfig[status].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="spatial-glass overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-slate-900/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-[#081521] dark:text-slate-400">
              <tr>
                <th className="p-4 text-left">Order Details</th>
                <th className="p-4 text-left">Customer</th>
                <th className="p-4 text-left">Type</th>
                <th className="p-4 text-left">Amount</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="p-10 text-center text-slate-500 dark:text-slate-400"
                  >
                    <Package className="mx-auto mb-3 h-10 w-10 opacity-50" />
                    <p>No orders found</p>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const status = getStatusConfig(order.status);
                  const StatusIcon = status.icon;

                  return (
                    <tr
                      key={order._id}
                      className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                    >
                      <td className="p-4">
                        <p className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                          #{order._id.slice(-8).toUpperCase()}
                        </p>
                        <div className="mt-0.5 flex items-center gap-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          <Calendar className="h-3 w-3" />
                          {new Date(order.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f4f6f8] text-[#145b7d] dark:bg-[#12273a]/75 dark:text-amber-300">
                            <Users className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">
                              {order.user?.name || "—"}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {order.user?.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                          {order.user?.clientType === "PRIVATE" ? (
                            <>
                              <ShoppingBag className="h-4 w-4 text-slate-400" />
                              <span>Private</span>
                            </>
                          ) : order.user?.clientType === "PUBLIC" ? (
                            <>
                              <Building2 className="h-4 w-4 text-slate-400" />
                              <span>Govt</span>
                            </>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold tabular-nums text-slate-900 dark:text-white">
                          ₹
                          {(
                            order.totalAmount ||
                            order.total ||
                            0
                          ).toLocaleString("en-IN")}
                        </p>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${status.color}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          {status.label}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <Button
                          size="sm"
                          to={`/admin/orders/${order._id}`}
                          className="min-h-8 px-3 py-1.5 text-xs"
                        >
                          View
                          <ChevronRight className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
