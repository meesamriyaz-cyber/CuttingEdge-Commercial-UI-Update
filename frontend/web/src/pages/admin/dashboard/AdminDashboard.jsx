import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Calendar,
  ClipboardList,
  FileText,
  LifeBuoy,
  Package,
  ReceiptText,
  ShoppingCart,
  Users,
} from "lucide-react";
import { motion as Motion } from "framer-motion";

import { fetchAdminEnquiries } from "../../../api/adminEnquiries";
import { fetchAdminQuotes } from "../../../api/adminQuotes";
import { API_URL } from "../../../api/client";
import { useAuthStore } from "../../../store/authStore";
import { Button } from "../../../components/ui";
import { containerVariants, fadeInVariants } from "../../../utils/animations";

function formatDate(value) {
  if (!value) return "Not recorded";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function formatMoney(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function buildSalesSeries(orders = []) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    return {
      key,
      label: new Intl.DateTimeFormat("en-IN", { month: "short" }).format(date),
      orders: 0,
      revenue: 0,
    };
  });
  const byKey = new Map(months.map((month) => [month.key, month]));

  orders.forEach((order) => {
    const date = new Date(order.createdAt);
    if (Number.isNaN(date.getTime())) return;
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const bucket = byKey.get(key);
    if (!bucket) return;
    bucket.orders += 1;
    bucket.revenue += order.pricing?.grandTotal || order.totalAmount || order.total || 0;
  });

  return months;
}

function StatCard({ title, value, description, icon: Icon, highlight = false }) {
  return (
    <Motion.div
      variants={fadeInVariants}
      className={`rounded-2xl p-5 transition ${
        highlight
          ? "bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] text-white ring-1 ring-white/10 dark:bg-amber-500 dark:from-amber-500 dark:via-amber-500 dark:to-amber-400 dark:text-slate-950"
          : "bg-white text-slate-950 shadow-[0_12px_36px_-24px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 dark:bg-[#0c1d2c] dark:text-white dark:ring-white/10"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`font-mono text-xs ${
              highlight ? "text-amber-300 dark:text-slate-900/75" : "text-slate-400"
            }`}
          >
            {title}
          </p>
          <p className="font-display tabular-nums-mono mt-2 text-2xl font-semibold sm:text-3xl">
            {value}
          </p>
          <p
            className={`mt-1 text-xs ${
              highlight ? "text-slate-300 dark:text-slate-900/80" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {description}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            highlight
              ? "bg-amber-500 text-slate-950 dark:bg-[#0c1d2c] dark:text-amber-400"
              : "bg-[#f4f6f8] text-slate-900 dark:bg-white/10 dark:text-amber-400"
          }`}
        >
          <Icon size={18} />
        </div>
      </div>
    </Motion.div>
  );
}

function ActivityRow({ activity }) {
  return (
    <Link
      to={activity.to}
      className="flex items-center gap-3.5 rounded-xl px-3 py-3.5 transition hover:bg-[#f4f6f8] dark:hover:bg-white/[0.04]"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f4f6f8] text-slate-800 dark:bg-white/10 dark:text-amber-400">
        <activity.icon size={16} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
          {activity.title}
        </p>
        <p className="tabular-nums-mono text-xs text-slate-400">
          {activity.meta}
        </p>
      </div>
      <span className="font-mono shrink-0 text-xs font-medium text-[#145b7d] dark:text-amber-400">
        {activity.status}
      </span>
    </Link>
  );
}

function SalesChart({ data, loading }) {
  const maxRevenue = Math.max(1, ...data.map((item) => item.revenue));
  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalOrders = data.reduce((sum, item) => sum + item.orders, 0);

  return (
    <section className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 dark:bg-[#0c1d2c] dark:ring-white/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
            Sales overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Six-month revenue trend
          </p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f4f6f8] text-slate-900 dark:bg-white/10 dark:text-amber-400">
          <BarChart3 size={17} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#f4f6f8] p-3.5 dark:bg-[#081521]">
          <p className="font-mono text-xs text-slate-400">Sales</p>
          <p className="font-display tabular-nums-mono mt-1 text-lg font-semibold text-slate-950 dark:text-white">
            {loading ? "..." : formatMoney(totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#f4f6f8] p-3.5 dark:bg-[#081521]">
          <p className="font-mono text-xs text-slate-400">Orders</p>
          <p className="font-display tabular-nums-mono mt-1 text-lg font-semibold text-slate-950 dark:text-white">
            {loading ? "..." : totalOrders}
          </p>
        </div>
      </div>

      <div className="mt-5 flex h-44 items-end gap-2.5 rounded-2xl bg-[#f4f6f8] p-4 dark:bg-[#081521]">
        {data.map((item) => {
          const height = loading ? 28 : Math.max(12, Math.round((item.revenue / maxRevenue) * 124));
          return (
            <div key={item.key} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2">
              <div className="flex h-32 w-full items-end justify-center">
                <div
                  className="w-full max-w-7 rounded-t-lg bg-[#0c1d2c] transition-all hover:bg-[#145b7d] dark:bg-amber-500 dark:hover:bg-amber-400"
                  style={{ height }}
                  title={`${item.label}: ${formatMoney(item.revenue)}`}
                />
              </div>
              <span className="tabular-nums-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const { accessToken, user } = useAuthStore();
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    activeQuotes: 0,
    totalQuotes: 0,
    newCustomers: 0,
    pendingEnquiries: 0,
    pendingServiceEnquiries: 0,
  });
  const [enquiries, setEnquiries] = useState([]);
  const [salesSeries, setSalesSeries] = useState(() => buildSalesSeries([]));
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        setLoading(true);

        const ordersRes = await fetch(`${API_URL}/admin/orders`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const ordersData = await ordersRes.json();
        const ordersList = Array.isArray(ordersData) ? ordersData : ordersData.orders || [];
        const totalRevenue = ordersList.reduce(
          (sum, order) => sum + (order.pricing?.grandTotal || order.totalAmount || order.total || 0),
          0,
        );
        setSalesSeries(buildSalesSeries(ordersList));

        const enquiryData = await fetchAdminEnquiries();
        const enquiryList = enquiryData.enquiries || enquiryData || [];
        setEnquiries(enquiryList);

        let pendingServiceCount = 0;
        try {
          const serviceRes = await fetch(`${API_URL}/admin/service-enquiries`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          const serviceData = await serviceRes.json();
          const serviceEnquiries = serviceData.enquiries || [];
          pendingServiceCount = serviceEnquiries.filter((enq) =>
            ["NEW", "IN_PROGRESS", "IN_REVIEW"].includes(enq.status),
          ).length;
        } catch (error) {
          console.error("Failed to load service enquiries:", error);
        }

        let newCustomers = 0;
        try {
          const usersRes = await fetch(`${API_URL}/admin/users`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (usersRes.ok) {
            const usersData = await usersRes.json();
            const users = usersData.users || [];
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            newCustomers = users.filter((currentUser) => {
              const createdAt = new Date(currentUser.createdAt);
              return createdAt >= thirtyDaysAgo;
            }).length;
          }
        } catch (error) {
          console.error("Failed to load users:", error);
        }

        let quoteList = [];
        try {
          const quoteData = await fetchAdminQuotes();
          quoteList = Array.isArray(quoteData) ? quoteData : quoteData.quotes || [];
        } catch (error) {
          console.error("Failed to load quote stats:", error);
        }

        setStats({
          totalOrders: ordersList.length,
          totalRevenue,
          pendingEnquiries: enquiryList.filter((enq) =>
            ["NEW", "IN_REVIEW"].includes(enq.status),
          ).length,
          pendingServiceEnquiries: pendingServiceCount,
          newCustomers,
          activeQuotes: quoteList.filter((quote) => quote.status === "SENT").length,
          totalQuotes: quoteList.length,
        });
        setLastUpdated(new Date());
      } catch (error) {
        console.error("Failed to load dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    if (accessToken) {
      loadDashboardData();
      const interval = setInterval(loadDashboardData, 30000);
      return () => clearInterval(interval);
    }

    return undefined;
  }, [accessToken]);

  const recentActivities = useMemo(
    () =>
      enquiries.slice(0, 6).map((enquiry) => ({
        title: enquiry.user?.organizationName || enquiry.user?.name || "Customer enquiry",
        meta: `${formatDate(enquiry.createdAt)} · #${enquiry._id?.slice(-6) || "request"}`,
        status: enquiry.status || "NEW",
        to: `/admin/enquiries/${enquiry._id}`,
        icon: ClipboardList,
      })),
    [enquiries],
  );

  return (
    <Motion.div
      className="space-y-6"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Dal-Slate Command Hero */}
      <Motion.section
        variants={fadeInVariants}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-6 text-white shadow-[0_22px_50px_-28px_rgba(12,29,44,0.45)] ring-1 ring-white/10 sm:p-8"
      >
        <div className="grid gap-6 xl:grid-cols-[1fr_280px] xl:items-end">
          <div>
            <p className="font-mono text-xs text-amber-300">
              Admin control
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Operations dashboard
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              Monitor orders, enquiries, quotations, and service requests from one command view.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/admin/products/new"
                className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <Package size={16} />
                New Product
              </Link>
              <Link
                to="/admin/enquiries"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white hover:text-slate-950"
              >
                <ClipboardList size={16} />
                Review Enquiries
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                <BadgeCheck size={19} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.name || "Administrator"}
                </p>
                <p className="tabular-nums-mono text-[11px] text-slate-400">
                  Signed in
                </p>
              </div>
            </div>
            <div className="tabular-nums-mono mt-3 flex items-center gap-2 text-[11px] text-slate-400">
              <Calendar size={13} />
              {lastUpdated ? `Synced ${lastUpdated.toLocaleTimeString("en-IN")}` : "Syncing..."}
            </div>
          </div>
        </div>
        <div className="khatamband-divider absolute inset-x-0 bottom-0 opacity-85" />
      </Motion.section>

      {/* KPI Strip */}
      <Motion.section variants={containerVariants} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Revenue"
          value={loading ? "..." : formatMoney(stats.totalRevenue)}
          description="Recorded order value"
          icon={ReceiptText}
          highlight
        />
        <StatCard
          title="Orders"
          value={loading ? "..." : stats.totalOrders}
          description="Total customer orders"
          icon={ShoppingCart}
        />
        <StatCard
          title="Enquiries"
          value={loading ? "..." : stats.pendingEnquiries}
          description="Product requests pending"
          icon={ClipboardList}
        />
        <StatCard
          title="Service"
          value={loading ? "..." : stats.pendingServiceEnquiries}
          description="Service requests pending"
          icon={LifeBuoy}
        />
      </Motion.section>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Motion.section
          variants={fadeInVariants}
          className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 dark:bg-[#0c1d2c] dark:ring-white/10"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                Recent product enquiries
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Latest government &amp; institutional requests
              </p>
            </div>
            <Button variant="secondary" size="sm" to="/admin/enquiries">
              View all
              <ArrowRight size={14} />
            </Button>
          </div>

          <div className="divide-y divide-slate-900/6 dark:divide-white/8">
            {loading && (
              <div className="py-10 text-center text-sm text-slate-400">
                Loading enquiries...
              </div>
            )}
            {!loading && recentActivities.length === 0 && (
              <div className="py-10 text-center text-sm text-slate-400">
                No recent enquiries yet.
              </div>
            )}
            {!loading &&
              recentActivities.map((activity) => (
                <ActivityRow key={activity.to} activity={activity} />
              ))}
          </div>
        </Motion.section>

        <Motion.aside variants={fadeInVariants} className="space-y-6">
          <SalesChart data={salesSeries} loading={loading} />

          <section className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 dark:bg-[#0c1d2c] dark:ring-white/10">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Quote overview
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#f4f6f8] p-4 dark:bg-[#081521]">
                <p className="font-mono text-xs text-slate-400">Active</p>
                <p className="font-display tabular-nums-mono mt-1 text-2xl font-semibold text-slate-950 dark:text-white">
                  {loading ? "..." : stats.activeQuotes}
                </p>
              </div>
              <div className="rounded-2xl bg-[#f4f6f8] p-4 dark:bg-[#081521]">
                <p className="font-mono text-xs text-slate-400">Total</p>
                <p className="font-display tabular-nums-mono mt-1 text-2xl font-semibold text-slate-950 dark:text-white">
                  {loading ? "..." : stats.totalQuotes}
                </p>
              </div>
            </div>
            <Button variant="secondary" size="sm" to="/admin/quotes" className="mt-4 w-full">
              <FileText size={15} />
              Manage Quotes
            </Button>
          </section>

          <section className="rounded-2xl bg-white p-5 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/6 dark:bg-[#0c1d2c] dark:ring-white/10">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f4f6f8] text-slate-900 dark:bg-white/10 dark:text-amber-400">
                <Users size={19} />
              </div>
              <div>
                <p className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  New customers
                </p>
                <p className="text-xs text-slate-400">Last 30 days</p>
              </div>
              <p className="font-display tabular-nums-mono ml-auto text-3xl font-semibold text-slate-950 dark:text-white">
                {loading ? "..." : stats.newCustomers}
              </p>
            </div>
          </section>
        </Motion.aside>
      </div>
    </Motion.div>
  );
}
