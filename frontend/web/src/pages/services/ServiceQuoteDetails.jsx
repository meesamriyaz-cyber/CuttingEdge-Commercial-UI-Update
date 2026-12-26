import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle, Clock, Download, AlertCircle } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import toast from "react-hot-toast";

export default function ServiceQuoteDetails() {
  const { id, enquiryId } = useParams();
  const navigate = useNavigate();
  const { accessToken } = useAuthStore();

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  async function loadQuote() {
    try {
      setLoading(true);
      setError("");

      let url;
      if (id) {
        url = `${API_URL}/services/quote/${id}`;
      } else if (enquiryId) {
        url = `${API_URL}/services/quote/by-enquiry/${enquiryId}`;
      } else {
        throw new Error("No quote ID or enquiry ID provided");
      }

      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Quote not found");

      setQuote(data);
    } catch (err) {
      setError(err.message);
      setQuote(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuote();
  }, [id, enquiryId]);

  async function handleDecision(decision) {
    try {
      setActionLoading(true);

      const res = await fetch(
        `${API_URL}/services/quote/${quote._id}/decision`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ decision }),
        },
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast.success(`Quote ${decision.toLowerCase()} successfully`);
      loadQuote();
    } catch (err) {
      toast.error(err.message || "Could not process quote");
    } finally {
      setActionLoading(false);
    }
  }

  async function downloadPDF() {
    try {
      const res = await fetch(`${API_URL}/services/quote/${quote._id}/pdf`, {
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
      a.download = `ServiceQuote-${quote._id.slice(-6)}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      toast.error(err.message || "Failed to download PDF");
    }
  }

  if (loading) {
    return (
      <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-4xl space-y-5">
            <div className="shimmer-skeleton h-28 rounded-2xl" />
            <div className="shimmer-skeleton h-40 rounded-2xl" />
            <div className="shimmer-skeleton h-40 rounded-2xl" />
          </div>
        </div>
      </RoleGate>
    );
  }

  if (error) {
    return (
      <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-4xl">
            <button
              onClick={() => navigate(-1)}
              className="btn-spatial-secondary mb-5 px-4 py-2 text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
              <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-500" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          </div>
        </div>
      </RoleGate>
    );
  }

  if (!quote) {
    return (
      <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
        <div className="min-h-screen bg-page px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-xl rounded-2xl bg-white p-10 text-center ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
            <p className="text-sm text-slate-600 dark:text-slate-300">Quote not available</p>
          </div>
        </div>
      </RoleGate>
    );
  }

  const isExpired = new Date(quote.validityDate) < new Date();
  const canDecide = quote.status === "SENT" && !isExpired;

  const statusText = isExpired && quote.status === "SENT" ? "EXPIRED" : quote.status;
  const statusClass =
    statusText === "APPROVED"
      ? "text-emerald-400"
      : statusText === "REJECTED" || statusText === "EXPIRED"
        ? "text-red-400"
        : "text-amber-400";

  return (
    <RoleGate allow={["PRIVATE", "PUBLIC"]} showFallback>
      <div className="min-h-screen bg-page px-4 py-8 sm:px-6 lg:py-12">
        <div className="mx-auto max-w-4xl space-y-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-900/8 transition hover:bg-slate-950 hover:text-white dark:bg-[#0c1d2c] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-amber-500 dark:hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {/* Dal-Slate Quote Header */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] text-white shadow-[0_18px_48px_-24px_rgba(12,29,44,0.45)] ring-1 ring-white/10">
            <div className="flex flex-col gap-5 p-7 sm:flex-row sm:items-end sm:justify-between sm:p-8">
              <div>
                <p className="tabular-nums-mono text-xs text-amber-300">
                  Service quotation · #{quote._id.slice(-6).toUpperCase()}
                </p>
                <h1 className="font-display mt-2 text-3xl font-semibold text-white">
                  {quote.enquiry?.service?.name ||
                    quote.enquiry?.serviceNameSnapshot ||
                    "Service Quotation"}
                </h1>
                <p className={`mt-2 text-xs font-semibold ${statusClass}`}>
                  Status: {statusText}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="font-mono text-xs text-slate-300">
                  Estimated amount
                </p>
                <p className="font-display tabular-nums-mono mt-1 text-3xl font-semibold text-white sm:text-4xl">
                  ₹{quote.estimatedAmount?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
            <div aria-hidden="true" className="khatamband-divider opacity-80" />
          </div>

          {/* Quote Details Card */}
          <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 sm:p-8 dark:bg-[#0c1d2c] dark:ring-white/10">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Quotation Metadata
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-900/10 pt-5 sm:grid-cols-3 dark:border-white/10">
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Category
                </p>
                <p className="mt-1.5 text-sm font-medium text-slate-950 dark:text-white">
                  {quote.enquiry?.service?.category || "Service"}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Valid until
                </p>
                <p
                  className={`tabular-nums-mono mt-1.5 text-sm font-semibold ${
                    isExpired ? "text-red-600 dark:text-red-400" : "text-slate-950 dark:text-white"
                  }`}
                >
                  {new Date(quote.validityDate).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Issued date
                </p>
                <p className="tabular-nums-mono mt-1.5 text-sm font-medium text-slate-950 dark:text-white">
                  {new Date(quote.createdAt).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>

            {quote.notes && (
              <div className="mt-6 border-t border-slate-900/10 pt-5 dark:border-white/10">
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Notes from admin
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {quote.notes}
                </p>
              </div>
            )}
          </div>

          {/* Requirements */}
          <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 sm:p-8 dark:bg-[#0c1d2c] dark:ring-white/10">
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Your Requirements
            </h2>
            <p className="mt-4 whitespace-pre-line rounded-2xl bg-[#f4f6f8] p-5 text-sm leading-relaxed text-slate-700 dark:bg-[#081521] dark:text-slate-200">
              {quote.enquiry?.requirementDetails || "No details provided"}
            </p>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Enquiry date
                </p>
                <p className="tabular-nums-mono mt-1 text-sm font-medium text-slate-950 dark:text-white">
                  {quote.enquiry?.createdAt
                    ? new Date(quote.enquiry.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "N/A"}
                </p>
              </div>
              <div>
                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Enquiry status
                </p>
                <p className="tabular-nums-mono mt-1 text-sm font-medium text-slate-950 dark:text-white">
                  {quote.enquiry?.status}
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="rounded-2xl bg-white p-6 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] ring-1 ring-slate-900/10 sm:p-8 dark:bg-[#0c1d2c] dark:ring-white/10">
            <h2 className="font-display text-lg font-bold text-slate-950 dark:text-white">
              Actions
            </h2>

            {canDecide ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Review this quotation and confirm your decision below.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() => handleDecision("APPROVED")}
                    disabled={actionLoading}
                    className="btn-success flex-1 gap-2 rounded-full py-3 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {actionLoading ? "Processing..." : "Accept Quote"}
                  </button>
                  <button
                    onClick={() => handleDecision("REJECTED")}
                    disabled={actionLoading}
                    className="btn-danger flex-1 gap-2 rounded-full py-3 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <XCircle className="h-4 w-4" />
                    {actionLoading ? "Processing..." : "Reject Quote"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl bg-[#f4f6f8] p-6 text-center dark:bg-[#081521]">
                {quote.status === "APPROVED" ? (
                  <div className="text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8" />
                    <p className="text-sm font-semibold">You have accepted this quote</p>
                  </div>
                ) : quote.status === "REJECTED" ? (
                  <div className="text-red-700 dark:text-red-400">
                    <XCircle className="mx-auto mb-2 h-8 w-8" />
                    <p className="text-sm font-semibold">You have rejected this quote</p>
                  </div>
                ) : isExpired ? (
                  <div className="text-slate-600 dark:text-slate-300">
                    <Clock className="mx-auto mb-2 h-8 w-8" />
                    <p className="text-sm font-semibold">This quote has expired</p>
                  </div>
                ) : null}
              </div>
            )}

            <div className="mt-6 border-t border-slate-900/10 pt-5 dark:border-white/10">
              <button
                onClick={downloadPDF}
                className="btn-spatial-secondary px-5 py-2.5 text-sm"
              >
                <Download className="h-4 w-4" />
                Download Quote (PDF)
              </button>
            </div>
          </div>
        </div>
      </div>
    </RoleGate>
  );
}
