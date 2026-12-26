import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { API_URL } from "../../api/client";
import { Button } from "../../components/ui";
import toast from "react-hot-toast";
import stageNetworkingImg from "../../assets/images/editorial/stage_networking.jpg";

export default function EnquiryForm() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const accessToken = useAuthStore((state) => state.accessToken);

  const [quantity, setQuantity] = useState(1);
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const productId = state?.productId;
  const productName = state?.productName;

  if (!productId) {
    return (
      <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-[0_18px_50px_-28px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
          <h1 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
            Invalid enquiry request
          </h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Please select a product before submitting an enquiry.
          </p>
          <Button type="button" onClick={() => navigate("/products")} className="mt-6">
            Browse products
          </Button>
        </div>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/govt/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          productId,
          quantity: parseInt(quantity, 10),
          requirements,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to submit enquiry");

      toast.success("Enquiry submitted successfully");
      navigate("/enquiries", { replace: true });
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Failed to submit enquiry");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-page px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-5xl">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-900/8 transition hover:bg-[#0c1d2c] hover:text-white dark:bg-[#0c1d2c] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-amber-500 dark:hover:text-slate-950"
        >
          <ArrowLeft size={15} />
          Back
        </button>

        <div className="grid overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_-34px_rgba(12,29,44,0.2)] ring-1 ring-slate-900/10 lg:grid-cols-[0.85fr_1.15fr] dark:bg-[#0c1d2c] dark:ring-white/10">
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-8 text-white">
            <img
              src={stageNetworkingImg}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a1926] via-[#0c1d2c]/80 to-[#0c1d2c]/45" />

            <div className="relative">
              <p className="font-mono text-xs text-amber-300">
                Government procurement
              </p>
              <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-white">
                Submit product enquiry
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Share required quantity and technical specifications so our Srinagar procurement desk can issue a formal GST quotation.
              </p>
            </div>

            <div className="relative mt-10 rounded-2xl bg-white/10 p-4 backdrop-blur ring-1 ring-white/15">
              <p className="font-mono text-xs text-slate-300">
                Selected product
              </p>
              <p className="font-display mt-1 text-base font-semibold text-white">
                {productName}
              </p>
            </div>
            <div className="khatamband-divider absolute inset-x-0 bottom-0 opacity-85" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-8 sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                Enquiry Details
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Track issued quotations inside My Enquiries and My Quotes.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-slate-500 dark:text-slate-400">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="theme-input tabular-nums-mono"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block font-mono text-xs text-slate-500 dark:text-slate-400">
                Requirements &amp; specifications
              </label>
              <textarea
                rows="5"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="theme-input"
                placeholder="Describe specifications, delivery location, installation needs, and timeline."
                required
              />
            </div>

            {error && (
              <div className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200 dark:bg-red-950/30 dark:text-red-300 dark:ring-red-900/50">
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate(-1)}
                size="lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                isLoading={loading}
                className="flex-1"
                size="lg"
              >
                {loading ? "Submitting..." : "Submit Enquiry"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
