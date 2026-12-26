import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { createQuoteFromEnquiry } from "../../../api/adminQuotes";
import { toast } from "react-hot-toast";
import { Button } from "../../../components/ui";

export default function AdminQuoteCreate() {
  const { id: enquiryId } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();

  const enquiry = state?.enquiry;

  const [form, setForm] = useState({
    price: "",
    validityDate: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const data = await createQuoteFromEnquiry(enquiryId, form);
      if (data?.emailSent === false) {
        toast.error(data.message || "Quote created, but email delivery failed");
      } else {
        toast.success(data?.message || "Quote created successfully");
      }
      navigate("/admin/enquiries", { replace: true });
    } catch (err) {
      toast.error(err.message || "Failed to create quote");
    } finally {
      setSubmitting(false);
    }
  }

  if (!enquiry) {
    return (
      <div className="spatial-glass max-w-xl rounded-2xl p-6 text-sm text-slate-600 dark:text-slate-300">
        Invalid enquiry context
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-5 py-2">
      <button
        onClick={() => navigate(-1)}
        className="btn-spatial-secondary px-3.5 py-2 text-sm"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div>
        <span className="signal-chip">Create Quote</span>
        <h2 className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
          Enquiry #{enquiry._id.slice(-6).toUpperCase()}
        </h2>
      </div>

      <div className="spatial-glass rounded-2xl p-5">
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Organization
        </h3>
        <p className="font-semibold text-slate-900 dark:text-white">
          {enquiry.user?.organizationName ||
            enquiry.user?.departmentName ||
            enquiry.user?.name}
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {enquiry.user?.officialEmail || enquiry.user?.email}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="spatial-glass space-y-4 rounded-2xl p-6"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Quote Amount (₹)
          </label>
          <input
            name="price"
            type="number"
            value={form.price}
            onChange={handleChange}
            placeholder="0"
            className="spatial-input tabular-nums"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Validity Date
          </label>
          <input
            name="validityDate"
            type="date"
            value={form.validityDate}
            onChange={handleChange}
            className="spatial-input tabular-nums"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
            Quote Terms / Notes
          </label>
          <textarea
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Delivery schedule, warranty, GST remarks..."
            rows={4}
            className="spatial-input"
          />
        </div>

        <Button
          type="submit"
          disabled={submitting}
          isLoading={submitting}
          className="w-full sm:w-auto"
        >
          {submitting ? "Creating..." : "Create Quote"}
        </Button>
      </form>
    </div>
  );
}
