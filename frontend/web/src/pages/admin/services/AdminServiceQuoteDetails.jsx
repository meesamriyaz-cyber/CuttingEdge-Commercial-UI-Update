import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-hot-toast";
import { ArrowLeft, CalendarDays, FileText, UserRound } from "lucide-react";

import { API_URL } from "../../../api/client";
import { useAuthStore } from "../../../store/authStore";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatDate(value) {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminServiceQuoteDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accessToken } = useAuthStore();

  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadQuote() {
      try {
        setLoading(true);

        const res = await fetch(`${API_URL}/admin/service-quotes/${id}`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load service quote");
        }

        setQuote(data);
      } catch (err) {
        setQuote(null);
        toast.error(err.message || "Failed to load service quote");
      } finally {
        setLoading(false);
      }
    }

    if (id) loadQuote();
  }, [id, accessToken]);

  if (loading) {
    return (
      <div className="max-w-4xl space-y-4">
        <div className="shimmer-skeleton h-9 w-24 rounded-lg" />
        <div className="spatial-glass rounded-2xl p-8">
          <div className="shimmer-skeleton h-6 w-56 rounded" />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="shimmer-skeleton h-24 rounded-xl" />
            <div className="shimmer-skeleton h-24 rounded-xl" />
            <div className="shimmer-skeleton h-24 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!quote) {
    return (
      <div className="spatial-glass max-w-3xl rounded-2xl p-8 text-center">
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Service quote not found
        </p>
      </div>
    );
  }

  const service = quote.enquiry?.service;

  return (
    <div className="max-w-4xl space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="btn-spatial-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <section className="spatial-glass rounded-2xl p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span className="signal-chip inline-flex">Service quote</span>
            <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
              Quote #{quote._id.slice(-6).toUpperCase()}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {service?.name || quote.enquiry?.serviceNameSnapshot || "Service"}
            </p>
          </div>

          <span className="inline-flex w-fit rounded-md border border-[#1d6fa3]/30 bg-[#145b7d]/10 px-2.5 py-1 text-xs font-semibold text-[#145b7d] dark:border-[#38a3cc]/30 dark:bg-[#145b7d]/25 dark:text-[#7dd3fc]">
            {quote.status}
          </span>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="panel-muted p-4">
            <FileText className="h-5 w-5 text-[#145b7d] dark:text-[#38a3cc]" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Estimated amount
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              {currencyFormatter.format(quote.estimatedAmount || 0)}
            </p>
          </div>

          <div className="panel-muted p-4">
            <CalendarDays className="h-5 w-5 text-[#c2640c] dark:text-[#f59e0b]" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Valid until
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white tabular-nums">
              {formatDate(quote.validityDate)}
            </p>
          </div>

          <div className="panel-muted p-4">
            <UserRound className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Customer
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
              {quote.user?.organizationName || quote.user?.name || "Customer"}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-2">
        <div className="spatial-glass rounded-2xl p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Customer
          </h2>
          <div className="mt-3 space-y-1 text-sm text-slate-600 dark:text-slate-300">
            <p className="font-medium text-slate-900 dark:text-white">
              {quote.user?.organizationName || quote.user?.name || "N/A"}
            </p>
            <p>{quote.user?.officialEmail || quote.user?.email || "N/A"}</p>
            {quote.user?.phone && (
              <p className="tabular-nums">{quote.user.phone}</p>
            )}
          </div>
        </div>

        <div className="spatial-glass rounded-2xl p-5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Service
          </h2>
          <div className="mt-3 space-y-1 text-sm text-slate-600 dark:text-slate-300">
            <p className="font-medium text-slate-900 dark:text-white">
              {service?.name || quote.enquiry?.serviceNameSnapshot || "N/A"}
            </p>
            <p>Category: {service?.category || "N/A"}</p>
            <p className="font-mono text-xs tabular-nums">
              Enquiry: {quote.enquiry?._id?.slice(-8).toUpperCase() || "N/A"}
            </p>
          </div>
        </div>
      </section>

      <section className="spatial-glass rounded-2xl p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Notes and requirements
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="panel-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Quote notes
            </p>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">
              {quote.notes || "No quote notes added."}
            </p>
          </div>
          <div className="panel-muted p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Customer requirement
            </p>
            <p className="mt-2 whitespace-pre-line text-sm text-slate-600 dark:text-slate-300">
              {quote.enquiry?.requirementDetails || "No requirement details provided."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
