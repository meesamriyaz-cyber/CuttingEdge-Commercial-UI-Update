import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  fetchAdminEnquiry,
  updateEnquiryStatus,
} from "../../../api/adminEnquiries";
import { fetchQuoteByEnquiry } from "../../../api/adminQuotes";
import { ArrowLeft, Building2, ShoppingBag } from "lucide-react";
import { toast } from "react-hot-toast";
import { Button } from "../../../components/ui";

const STATUSES = ["NEW", "IN_REVIEW", "QUOTED", "CLOSED"];

export default function AdminEnquiryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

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

      const enquiryData = await fetchAdminEnquiry(id);

      if (!enquiryData || !enquiryData._id) {
        throw new Error("Invalid enquiry data received from server");
      }

      setEnquiry(enquiryData);
      setStatus(enquiryData.status || "NEW");
      setAdminRemark(enquiryData.adminRemark || "");

      if (enquiryData.status === "QUOTED") {
        try {
          const q = await fetchQuoteByEnquiry(id);
          setQuote(q);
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
    try {
      setSaving(true);
      await updateEnquiryStatus(id, status, adminRemark);
      toast.success("Enquiry updated");
      load();
    } catch (err) {
      toast.error(err.message || "Failed to update enquiry");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">
        Loading enquiry...
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="spatial-glass max-w-xl rounded-2xl p-6">
        <p className="font-semibold text-red-600 dark:text-red-400">
          Enquiry not found
        </p>
        {error && (
          <div className="mt-3 rounded-lg border border-red-300/60 bg-red-50 p-3 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-950/35 dark:text-red-200">
            <p className="font-medium">Error details:</p>
            <p>{error}</p>
          </div>
        )}
        <p className="mt-3 font-mono text-xs text-slate-500 dark:text-slate-400">
          ID: {id}
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6 py-2">
      <button
        onClick={() => navigate(-1)}
        className="btn-spatial-secondary px-3.5 py-2 text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div>
        <span className="signal-chip">Government Enquiry</span>
        <h2 className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
          Enquiry #{enquiry._id.slice(-6).toUpperCase()}
        </h2>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="spatial-glass rounded-2xl p-5">
          <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
            Organization
          </h3>
          <p className="text-sm text-slate-700 dark:text-slate-200">
            {enquiry.user?.organizationName ||
              enquiry.user?.departmentName ||
              enquiry.user?.name}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {enquiry.user?.officialEmail || enquiry.user?.email}
          </p>
          <div className="mt-3 flex items-center gap-1.5 border-t border-slate-900/10 pt-3 text-sm text-slate-600 dark:border-white/10 dark:text-slate-300">
            {enquiry.user?.clientType === "PRIVATE" ? (
              <>
                <ShoppingBag className="h-4 w-4 text-slate-400" />
                <span>Private Customer</span>
              </>
            ) : enquiry.user?.clientType === "PUBLIC" ? (
              <>
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>Government Client</span>
              </>
            ) : (
              <span>—</span>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          {status === "IN_REVIEW" && !quote && (
            <button
              onClick={() =>
                navigate(`/admin/enquiries/${id}/create-quote`, {
                  state: { enquiry },
                })
              }
              className="btn-success px-5 py-2.5 text-sm"
            >
              Create Quote
            </button>
          )}

          {quote && (
            <button
              onClick={() => navigate(`/admin/quotes/${quote._id}`)}
              className="btn-spatial-primary px-5 py-2.5 text-sm"
            >
              View Quote
            </button>
          )}
        </div>
      </div>

      <div className="spatial-glass space-y-4 rounded-2xl p-6">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Status Management
        </h3>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="spatial-input"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Internal Admin Remarks
          </label>
          <textarea
            value={adminRemark}
            onChange={(e) => setAdminRemark(e.target.value)}
            placeholder="Add internal review notes"
            className="spatial-input"
            rows={3}
          />
        </div>

        <Button onClick={handleUpdate} disabled={saving} isLoading={saving}>
          {saving ? "Saving..." : "Save Update"}
        </Button>
      </div>

      <div className="spatial-glass rounded-2xl p-6">
        <h3 className="mb-2 text-base font-semibold text-slate-900 dark:text-white">
          Client Requirements
        </h3>
        <p className="panel-muted whitespace-pre-line p-4 text-sm text-slate-700 dark:text-slate-200">
          {enquiry.requirements || "No special requirements provided."}
        </p>
      </div>
    </div>
  );
}
