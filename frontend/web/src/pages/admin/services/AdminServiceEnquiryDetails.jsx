import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FilePlus2, FileText } from "lucide-react";
import { API_URL } from "../../../api/client";
import { useAuthStore } from "../../../store/authStore";
import { Button } from "../../../components/ui";
import { toast } from "react-hot-toast";

const STATUSES = ["NEW", "IN_PROGRESS", "QUOTED", "COMPLETED", "CLOSED"];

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

export default function AdminServiceEnquiryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accessToken } = useAuthStore();

  const [enquiry, setEnquiry] = useState(null);
  const [quote, setQuote] = useState(null);
  const [status, setStatus] = useState("NEW");
  const [adminRemark, setAdminRemark] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      setLoading(true);
      setError(null);

      if (!id) {
        throw new Error("No enquiry ID provided in URL");
      }

      const enquiryRes = await fetch(`${API_URL}/admin/service-enquiries/${id}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!enquiryRes.ok) {
        throw new Error("Failed to load enquiry");
      }

      const enquiryData = await enquiryRes.json();
      setEnquiry(enquiryData);
      setStatus(enquiryData.status || "NEW");
      setAdminRemark(enquiryData.adminRemark || "");

      if (enquiryData.status === "QUOTED") {
        try {
          const quoteRes = await fetch(`${API_URL}/admin/service-quotes/by-enquiry/${id}`, {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          });

          if (!quoteRes.ok) {
            throw new Error("Quote not found");
          }

          const foundQuote = await quoteRes.json();
          setQuote(foundQuote);
        } catch {
          setQuote(null);
        }
      } else {
        setQuote(null);
      }
    } catch (err) {
      setError(err.message || "Failed to load enquiry");
      setEnquiry(null);
      toast.error(err.message || "Failed to load enquiry");
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    setSaving(true);

    try {
      const res = await fetch(`${API_URL}/admin/service-enquiries/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ status, adminRemark }),
      });

      if (!res.ok) {
        throw new Error("Failed to update status");
      }

      toast.success("Service enquiry updated");
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl space-y-4">
        <div className="shimmer-skeleton h-9 w-24 rounded-lg" />
        <div className="spatial-glass rounded-2xl p-6 space-y-4">
          <div className="shimmer-skeleton h-6 w-60 rounded" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="shimmer-skeleton h-24 rounded-xl" />
            <div className="shimmer-skeleton h-24 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="spatial-glass max-w-2xl rounded-2xl p-6 space-y-3">
        <p className="font-semibold text-red-600 dark:text-red-400">
          Enquiry not found
        </p>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50/80 p-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
            <p className="font-medium">Error details:</p>
            <p className="mt-0.5">{error}</p>
          </div>
        )}
        <p className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          ID: {id}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="btn-spatial-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      </div>
    );
  }

  const badgeClass = STATUS_BADGES[enquiry.status] || STATUS_BADGES.CLOSED;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate(-1)}
          className="btn-spatial-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {status === "IN_PROGRESS" && !quote && (
            <button
              onClick={() =>
                navigate(`/admin/service-enquiries/${id}/create-quote`, {
                  state: { enquiry },
                })
              }
              className="btn-success inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
            >
              <FilePlus2 className="h-4 w-4" />
              Create Quote
            </button>
          )}

          {quote && (
            <button
              onClick={() => navigate(`/admin/service-quotes/${quote._id}`)}
              className="btn-spatial-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold"
            >
              <FileText className="h-4 w-4" />
              View Quote
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="signal-chip inline-flex">Service Enquiry</span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            Enquiry #{enquiry._id.slice(-6).toUpperCase()}
          </h2>
        </div>
        <span
          className={`inline-flex w-fit rounded-md border px-2.5 py-1 text-xs font-semibold ${badgeClass}`}
        >
          {(enquiry.status || "NEW").replace("_", " ")}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="spatial-glass rounded-2xl p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Customer
          </h3>
          <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
            {enquiry.user?.organizationName || enquiry.user?.name}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {enquiry.user?.officialEmail || enquiry.user?.email}
          </p>
          {enquiry.user?.phone && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 tabular-nums">
              Phone: {enquiry.user.phone}
            </p>
          )}
        </div>

        <div className="spatial-glass rounded-2xl p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Service
          </h3>
          <p className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
            {enquiry.service?.name || enquiry.serviceNameSnapshot}
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Category: {enquiry.service?.category || "N/A"}
          </p>
        </div>
      </div>

      <div className="spatial-glass rounded-2xl p-5 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Status Management
        </h3>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Workflow Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="spatial-input w-full rounded-lg px-3 py-2 text-sm"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Internal Admin Remarks
          </label>
          <textarea
            value={adminRemark}
            onChange={(e) => setAdminRemark(e.target.value)}
            placeholder="Internal admin remarks"
            className="spatial-input w-full rounded-lg px-3 py-2 text-sm"
            rows={3}
          />
        </div>

        <Button
          onClick={handleUpdate}
          disabled={saving}
          className="px-5 py-2 text-sm"
        >
          {saving ? "Saving..." : "Save Update"}
        </Button>
      </div>

      <div className="spatial-glass rounded-2xl p-5">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Client Requirements
        </h3>
        <div className="panel-muted mt-3 p-4">
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {enquiry.requirementDetails || "No requirements provided."}
          </p>
        </div>
      </div>

      <div className="spatial-glass rounded-2xl p-5">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Enquiry Timeline
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div className="panel-muted p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Created
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white tabular-nums">
              {new Date(enquiry.createdAt).toLocaleString("en-IN")}
            </p>
          </div>
          <div className="panel-muted p-3.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Last Updated
            </p>
            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white tabular-nums">
              {new Date(enquiry.updatedAt).toLocaleString("en-IN")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
