import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Download } from "lucide-react";
import { fetchAdminQuote } from "../../../api/adminQuotes";
import { Skeleton } from "../../../components/Skeleton";
import { toast } from "react-hot-toast";
import { useAuthStore } from "../../../store/authStore";
import { API_URL as API_BASE } from "../../../config/apiBase";

export default function AdminQuoteDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const hasFetchedRef = useRef(false);
  const { accessToken } = useAuthStore();

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const data = await fetchAdminQuote(id);
      setQuote(data);
    } catch (err) {
      toast.error(err.message || "Failed to load quote");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!id) return;
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    load();
  }, [id]);

  async function downloadPDF() {
    try {
      const res = await fetch(`${API_BASE}/admin/quotes/${quote._id}/pdf`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to download PDF");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Quote-${quote._id.slice(-6)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4 py-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-36 w-full" />
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="spatial-glass max-w-3xl rounded-2xl p-8 text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Quote not found
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-5 py-2">
      <button
        onClick={() => navigate(-1)}
        className="btn-spatial-secondary px-3.5 py-2 text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
          Quote #{quote.quoteNumber || quote._id.slice(-6).toUpperCase()}
        </h2>
        <span className="inline-flex items-center rounded-md border border-[#145b7d]/25 bg-[#f4f6f8] px-2.5 py-1 text-xs font-semibold text-[#145b7d] dark:border-amber-400/30 dark:bg-[#12273a]/75 dark:text-amber-300">
          {quote.status}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="spatial-glass rounded-2xl p-5">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Organization
          </h3>
          <p className="font-semibold text-slate-900 dark:text-white">
            {quote.user?.organizationName || quote.user?.name || "N/A"}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {quote.user?.officialEmail || quote.user?.email || "N/A"}
          </p>
        </div>

        <div className="spatial-glass rounded-2xl p-5">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Quote Summary
          </h3>

          <div className="space-y-1.5 text-sm tabular-nums text-slate-700 dark:text-slate-200">
            <div>
              Amount:{" "}
              <strong className="text-slate-900 dark:text-white">
                ₹{Number(quote.price || 0).toLocaleString("en-IN")}
              </strong>
            </div>
            <div>
              Valid till:{" "}
              {quote.validityDate
                ? new Date(quote.validityDate).toLocaleDateString("en-IN")
                : "N/A"}
            </div>
            <div>
              Status:{" "}
              <strong className="text-slate-900 dark:text-white">
                {quote.status}
              </strong>
            </div>
          </div>

          <button
            onClick={downloadPDF}
            className="btn-spatial-primary mt-4 px-4 py-2 text-sm"
          >
            <Download className="h-4 w-4" />
            Download Quote PDF
          </button>
        </div>
      </div>

      <div className="spatial-glass rounded-2xl p-5">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Quote Details
        </h3>
        <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
          {quote.notes || quote.description || "—"}
        </p>
      </div>
    </div>
  );
}
