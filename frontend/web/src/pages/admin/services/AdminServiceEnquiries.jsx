import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { API_URL } from "../../../api/client";
import { useAuthStore } from "../../../store/authStore";
import { Button } from "../../../components/ui";

const STATUS_BADGES = {
  NEW: "border-[#1d6fa3]/30 bg-[#145b7d]/10 text-[#145b7d] dark:border-[#38a3cc]/30 dark:bg-[#145b7d]/25 dark:text-[#7dd3fc]",
  IN_PROGRESS:
    "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-200",
  QUOTED:
    "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  COMPLETED:
    "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  CLOSED:
    "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-[#12273a]/80 dark:text-slate-300",
};

export default function AdminServiceEnquiries() {
  const { accessToken } = useAuthStore();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/admin/service-enquiries`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const data = await res.json();
      setEnquiries(Array.isArray(data) ? data : data.enquiries || []);
    } catch (err) {
      console.error("Failed to load service enquiries", err);
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const getStatusClass = (status = "NEW") =>
    STATUS_BADGES[status] || STATUS_BADGES.CLOSED;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="signal-chip inline-flex">Service Desk</span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Service Enquiries
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400 tabular-nums">
            {enquiries.length} total service enquiries
          </p>
        </div>
      </div>

      <div className="spatial-glass overflow-hidden rounded-2xl">
        {loading ? (
          <div className="p-10 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#145b7d]/25 border-t-[#145b7d] dark:border-[#38a3cc]/25 dark:border-t-[#f59e0b]" />
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
              Loading enquiries…
            </p>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-600 dark:text-slate-400">
            No service enquiries found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-100/70 dark:border-white/10 dark:bg-[#081521]">
                <tr>
                  <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    ID
                  </th>
                  <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Customer
                  </th>
                  <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Service
                  </th>
                  <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Status
                  </th>
                  <th className="p-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Date
                  </th>
                  <th className="p-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                {enquiries.map((enq) => (
                  <tr
                    key={enq._id}
                    className="transition-colors hover:bg-slate-100/60 dark:hover:bg-white/[0.03]"
                  >
                    <td className="p-4 font-mono text-xs font-semibold text-slate-900 dark:text-white tabular-nums">
                      #{enq._id.slice(-8).toUpperCase()}
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {enq.user?.organizationName ||
                          enq.user?.name ||
                          "Customer"}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {enq.user?.officialEmail || enq.user?.email}
                      </div>
                    </td>

                    <td className="p-4">
                      <div className="font-medium text-slate-900 dark:text-white">
                        {enq.service?.name ||
                          enq.serviceNameSnapshot ||
                          "Service"}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {enq.service?.category || "N/A"}
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${getStatusClass(
                          enq.status,
                        )}`}
                      >
                        {(enq.status || "NEW").replace("_", " ")}
                      </span>
                    </td>

                    <td className="p-4 text-slate-600 dark:text-slate-300 tabular-nums">
                      {new Date(enq.createdAt).toLocaleDateString("en-IN")}
                    </td>

                    <td className="p-4 text-right">
                      <Button
                        size="sm"
                        to={`/admin/service-enquiries/${enq._id}`}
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
