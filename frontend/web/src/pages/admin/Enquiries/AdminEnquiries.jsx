import { useEffect, useState } from "react";
import { fetchAdminEnquiries } from "../../../api/adminEnquiries";
import { Building2, ChevronRight, ShoppingBag } from "lucide-react";
import { Button } from "../../../components/ui";

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const data = await fetchAdminEnquiries();
      setEnquiries(Array.isArray(data) ? data : data.enquiries || []);
    } catch (err) {
      console.error("Failed to load admin enquiries", err);
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const getStatusColor = (status = "NEW") => {
    switch (status) {
      case "NEW":
        return "border-[#145b7d]/25 bg-[#f4f6f8] text-[#145b7d] dark:border-amber-400/30 dark:bg-[#12273a]/75 dark:text-amber-300";
      case "IN_REVIEW":
        return "border-amber-300/70 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-300";
      case "QUOTED":
        return "border-emerald-300/70 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/35 dark:text-emerald-300";
      case "CLOSED":
      default:
        return "border-slate-300/70 bg-slate-100 text-slate-700 dark:border-white/10 dark:bg-[#12273a] dark:text-slate-300";
    }
  };

  return (
    <div className="space-y-6 py-2">
      <div>
        <span className="signal-chip">Procurement Queue</span>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
          Government Enquiries
        </h2>
        <p className="mt-1 text-sm tabular-nums text-slate-600 dark:text-slate-400">
          {enquiries.length} total enquiries
        </p>
      </div>

      <div className="spatial-glass overflow-hidden rounded-xl">
        {loading ? (
          <div className="p-10 text-center">
            <div className="mx-auto h-7 w-7 animate-spin rounded-full border-b-2 border-[#145b7d] dark:border-amber-400" />
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Loading enquiries...
            </p>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600 dark:text-slate-400">
            No enquiries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-slate-900/[0.03] text-xs font-semibold uppercase tracking-wider text-slate-600 dark:bg-[#081521] dark:text-slate-400">
                <tr>
                  <th className="p-4 text-left">ID</th>
                  <th className="p-4 text-left">Organization</th>
                  <th className="p-4 text-left">Type</th>
                  <th className="p-4 text-left">Product</th>
                  <th className="p-4 text-left">Qty</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-900/10 dark:divide-white/10">
                {enquiries.map((enq) => (
                  <tr
                    key={enq._id}
                    className="transition-colors hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03]"
                  >
                    <td className="p-4 font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                      {enq._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {enq.user?.organizationName ||
                          enq.user?.departmentName ||
                          enq.user?.name ||
                          "Government Dept"}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {enq.user?.officialEmail || enq.user?.email}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                        {enq.user?.clientType === "PRIVATE" ? (
                          <>
                            <ShoppingBag className="h-4 w-4 text-slate-400" />
                            <span>Private</span>
                          </>
                        ) : enq.user?.clientType === "PUBLIC" ? (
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
                      <div className="font-medium text-slate-900 dark:text-white">
                        {enq.product?.name || "Product"}
                      </div>
                      <div className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        SKU: {enq.product?.sku || "N/A"}
                      </div>
                    </td>

                    <td className="p-4 tabular-nums text-slate-900 dark:text-slate-200">
                      {enq.quantity || 1}
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold ${getStatusColor(
                          enq.status,
                        )}`}
                      >
                        {(enq.status || "NEW").replace("_", " ")}
                      </span>
                    </td>

                    <td className="p-4 text-right">
                      <Button
                        size="sm"
                        to={`/admin/enquiries/${enq._id}`}
                        className="min-h-8 px-3 py-1.5 text-xs"
                      >
                        View
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
