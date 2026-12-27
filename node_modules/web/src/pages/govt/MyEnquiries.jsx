import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import Pagination from "../../components/Pagination";
import DataTable from "../../components/DataTable";
import PageHeader from "../../components/PageHeader";
import stageNetworkingImg from "../../assets/images/editorial/stage_networking.jpg";

export default function MyEnquiries() {
  const { accessToken } = useAuthStore();

  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [showRequirements, setShowRequirements] = useState(false);

  async function loadEnquiries() {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: pageSize.toString(),
      });

      if (searchTerm.trim()) params.append("search", searchTerm.trim());
      if (statusFilter !== "ALL") params.append("status", statusFilter);
      if (dateRange.start) params.append("startDate", dateRange.start);
      if (dateRange.end) params.append("endDate", dateRange.end);

      const res = await fetch(`${API_URL}/govt/enquiries/my?${params}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load enquiries");

      setEnquiries(data.enquiries || []);
      setTotalItems(data.total || data.enquiries.length);
    } catch (err) {
      setError(err.message);
      setEnquiries([]);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, dateRange]);

  useEffect(() => {
    loadEnquiries();
  }, [currentPage, pageSize, searchTerm, statusFilter, dateRange]);

  const getStatusClass = (status = "NEW") => {
    switch (status) {
      case "NEW":
        return "text-amber-700 dark:text-amber-300";
      case "IN_REVIEW":
        return "text-amber-700 dark:text-amber-400";
      case "QUOTED":
        return "text-emerald-700 dark:text-emerald-400";
      default:
        return "text-slate-500 dark:text-slate-400";
    }
  };

  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "ID",
        accessor: (item) => item._id.slice(-8).toUpperCase(),
        className: "w-24 tabular-nums-mono",
        sortable: true,
      },
      {
        key: "product",
        header: "Product",
        accessor: (item) => item.product?.name || "Product",
        className: "w-48 font-medium",
        sortable: true,
      },
      {
        key: "sku",
        header: "SKU",
        accessor: (item) => item.product?.sku || "N/A",
        className: "w-24 tabular-nums-mono",
        sortable: true,
      },
      {
        key: "quantity",
        header: "Qty",
        accessor: (item) => item.quantity || 1,
        className: "w-16 text-center tabular-nums-mono",
        sortable: true,
      },
      {
        key: "status",
        header: "Status",
        accessor: (item) => item.status || "NEW",
        render: (item) => (
          <span
            className={`font-mono text-xs font-medium ${getStatusClass(item.status)}`}
          >
            {(item.status || "NEW").replace("_", " ")}
          </span>
        ),
        className: "w-28",
        sortable: true,
      },
      {
        key: "createdAt",
        header: "Submitted",
        accessor: (item) => new Date(item.createdAt).toLocaleDateString("en-IN"),
        className: "w-32 tabular-nums-mono",
        sortable: true,
      },
      {
        key: "actions",
        header: "Actions",
        render: (item) => (
          <div className="flex items-center gap-4">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEnquiry(item);
                setShowRequirements(true);
              }}
              className="text-xs font-semibold text-amber-700 transition hover:text-slate-950 dark:text-amber-400 dark:hover:text-amber-300"
            >
              Requirements
            </button>
            {item.status === "QUOTED" && (
              <a
                href={`/quotes/enquiry/${item._id}`}
                className="text-xs font-semibold text-emerald-700 transition hover:underline dark:text-emerald-400"
              >
                View Quote
              </a>
            )}
          </div>
        ),
        className: "w-52",
        sortable: false,
      },
    ],
    [],
  );

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(totalItems / pageSize);

  if (loading && currentPage === 1) {
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-[1440px] space-y-5">
            <div className="shimmer-skeleton h-48 rounded-2xl" />
            <div className="shimmer-skeleton h-64 rounded-2xl" />
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
            <p className="text-sm font-medium text-red-600 dark:text-red-300">{error}</p>
          </div>
        </div>
      </RoleGate>
    );
  }

  return (
    <RoleGate allow={["PUBLIC"]} showFallback>
      <div className="min-h-screen bg-page pb-20">
        <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
          <PageHeader
            variant="compact"
            eyebrow="Procurement tracking"
            title="My enquiries"
            description="Search submitted requirements, monitor review status, and move straight into quote approval."
            image={stageNetworkingImg}
            rightSlot={
              <div className="rounded-2xl bg-white/[0.08] px-6 py-4 backdrop-blur ring-1 ring-white/15">
                <p className="font-mono text-xs text-slate-300">Total enquiries</p>
                <p className="font-display tabular-nums-mono mt-1 text-3xl font-semibold text-white">
                  {totalItems}
                </p>
              </div>
            }
          />

          {/* Filter Bar */}
          <div className="rounded-2xl bg-white p-5 shadow-[0_12px_36px_-24px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-500 dark:text-slate-400">
                  Search
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Product, SKU, or status"
                  className="theme-input text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block font-mono text-xs text-slate-500 dark:text-slate-400">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="theme-input text-sm"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="NEW">New</option>
                  <option value="IN_REVIEW">In Review</option>
                  <option value="QUOTED">Quoted</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1.5 block font-mono text-xs text-slate-500 dark:text-slate-400">
                    Start
                  </label>
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) =>
                      setDateRange((prev) => ({ ...prev, start: e.target.value }))
                    }
                    className="theme-input text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-xs text-slate-500 dark:text-slate-400">
                    End
                  </label>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) =>
                      setDateRange((prev) => ({ ...prev, end: e.target.value }))
                    }
                    className="theme-input text-sm"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("ALL");
                    setDateRange({ start: "", end: "" });
                  }}
                  className="btn-spatial-secondary w-full py-2.5 text-sm"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
            <DataTable
              data={enquiries}
              columns={columns}
              isLoading={loading}
              emptyMessage="You have not submitted any enquiries yet."
              sortable
              searchable={false}
              className="border-0"
            />

            {totalPages > 1 && (
              <div className="border-t border-slate-900/10 px-5 py-4 dark:border-white/10">
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  pageSize={pageSize}
                  onPageSizeChange={handlePageSizeChange}
                  totalItems={totalItems}
                />
              </div>
            )}
          </div>
        </div>

        {/* Requirements Modal */}
        {showRequirements && selectedEnquiry && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowRequirements(false)}
          >
            <motion.div
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-900/10 px-6 py-4 dark:border-white/10">
                <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                  Requirements
                </h3>
                <button
                  onClick={() => setShowRequirements(false)}
                  aria-label="Close"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f6f8] text-slate-600 transition hover:bg-[#0c1d2c] hover:text-white dark:bg-white/10 dark:text-slate-300"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-4 p-6">
                <div>
                  <p className="font-mono text-xs text-slate-400">Product</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                    {selectedEnquiry.product?.name || "Product"}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-xs text-slate-400">Quantity</p>
                  <p className="tabular-nums-mono mt-1 text-sm font-semibold text-slate-950 dark:text-white">
                    {selectedEnquiry.quantity || 1}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-xs text-slate-400">Specifications</p>
                  <div className="mt-1.5 rounded-2xl bg-[#f4f6f8] p-4 dark:bg-[#081521]">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {selectedEnquiry.requirements || "No additional requirements provided."}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setShowRequirements(false)}
                    className="btn-spatial-secondary px-5 py-2 text-sm"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </RoleGate>
  );
}
