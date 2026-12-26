import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { API_URL } from "../../../api/client";
import { useAuthStore } from "../../../store/authStore";
import { Button } from "../../../components/ui";
import { toast } from "react-hot-toast";

export default function AdminServiceQuoteCreate() {
  const { id: enquiryId } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const { accessToken } = useAuthStore();

  const enquiry = state?.enquiry;

  const [form, setForm] = useState({
    estimatedAmount: "",
    validityDate: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(
        `${API_URL}/admin/service-quotes/from-enquiry/${enquiryId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(form),
        },
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create quote");
      }

      if (data?.emailSent === false) {
        toast.error(data.message || "Quote created, but email delivery failed");
      } else {
        toast.success(data.message || "Service quote created successfully");
      }
      navigate("/admin/service-enquiries", { replace: true });
    } catch (err) {
      toast.error(err.message || "Failed to create quote");
    } finally {
      setLoading(false);
    }
  }

  if (!enquiry) {
    return (
      <div className="spatial-glass max-w-xl rounded-2xl p-6 space-y-4">
        <p className="font-semibold text-red-600 dark:text-red-400">
          Invalid enquiry context
        </p>
        <button
          onClick={() => navigate("/admin/service-enquiries")}
          className="btn-spatial-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Enquiries
        </button>
      </div>
    );
  }

  const defaultValidityDate = new Date();
  defaultValidityDate.setDate(defaultValidityDate.getDate() + 30);
  const formattedDefaultDate = defaultValidityDate.toISOString().split("T")[0];

  return (
    <div className="max-w-2xl space-y-5">
      <button
        onClick={() => navigate(-1)}
        className="btn-spatial-secondary inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div>
        <span className="signal-chip inline-flex">Quote Builder</span>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
          Create Service Quote for Enquiry #{enquiry._id.slice(-6).toUpperCase()}
        </h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="spatial-glass rounded-2xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Customer
          </h3>
          <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            {enquiry.user?.organizationName || enquiry.user?.name}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {enquiry.user?.officialEmail || enquiry.user?.email}
          </p>
        </div>

        <div className="spatial-glass rounded-2xl p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Service
          </h3>
          <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
            {enquiry.service?.name || enquiry.serviceNameSnapshot}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Category: {enquiry.service?.category || "N/A"}
          </p>
        </div>
      </div>

      <div className="spatial-glass rounded-2xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Requirements
        </h3>
        <div className="panel-muted mt-2.5 p-3.5">
          <p className="whitespace-pre-line text-sm text-slate-700 dark:text-slate-300">
            {enquiry.requirementDetails || "No requirements provided."}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="spatial-glass rounded-2xl p-5 space-y-4"
      >
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
          Quote Details
        </h3>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Estimated Amount (₹)
          </label>
          <input
            name="estimatedAmount"
            type="number"
            value={form.estimatedAmount}
            onChange={handleChange}
            placeholder="Enter amount"
            className="spatial-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Valid Until
          </label>
          <input
            name="validityDate"
            type="date"
            value={form.validityDate}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            className="spatial-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
            required
          />
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Default: 30 days from today ({formattedDefaultDate})
          </p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            Notes / Terms
          </label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Enter any terms, conditions, or additional notes"
            rows={4}
            className="spatial-input w-full rounded-lg px-3 py-2 text-sm"
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full justify-center py-2.5 text-sm"
        >
          {loading ? "Creating Quote..." : "Create Quote"}
        </Button>
      </form>
    </div>
  );
}
