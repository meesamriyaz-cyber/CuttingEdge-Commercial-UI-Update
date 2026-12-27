import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { API_URL } from "../../api/client";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../../components/ui";
import toast from "react-hot-toast";
import { getServiceContent } from "../../data/serviceContent";

export default function ServiceEnquiry() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const { accessToken, user } = useAuthStore();

  const [service, setService] = useState(null);
  const [requirement, setRequirement] = useState(
    () => location.state?.prefill || "",
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadService() {
      if (!slug) {
        setError("No service specified");
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_URL}/services/${slug}`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Unable to load service details. Please try again.");
        }
        const data = await res.json();

        if (res.ok) {
          setService(data);
        } else {
          setError(data.message || "Service not found");
        }
      } catch {
        setError("Failed to load service. Please try again.");
      } finally {
        setLoading(false);
      }
    }
    loadService();
  }, [slug]);

  async function handleSubmit(e) {
    e.preventDefault();

    if (!requirement.trim()) {
      toast.error("Please describe your requirement");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/services/enquiry`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          serviceId: service._id,
          requirementDetails: requirement,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to submit enquiry");
      }

      toast.success("Service enquiry submitted");
      navigate("/service-enquiries");
    } catch (err) {
      toast.error(err.message || "Failed to submit enquiry");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <section className="flex min-h-[75vh] items-center bg-page px-4 py-14 sm:px-6">
        <div className="mx-auto w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-[0_18px_50px_-28px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10">
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Login Required
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Please login to submit an enquiry about our services.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login" className="btn-spatial-primary px-6 py-2.5 text-sm">
              Login
            </Link>
            <Link to="/register" className="btn-spatial-secondary px-6 py-2.5 text-sm">
              Register
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center bg-page px-4 py-14">
        <div className="shimmer-skeleton h-96 w-full max-w-2xl rounded-2xl" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="flex min-h-[75vh] items-center bg-page px-4 py-14 sm:px-6">
        <div className="mx-auto w-full max-w-lg rounded-2xl bg-white p-10 text-center shadow-[0_18px_50px_-28px_rgba(12,29,44,0.14)] ring-1 ring-red-200 dark:bg-[#0c1d2c] dark:ring-red-900/40">
          <h2 className="font-display text-2xl font-bold text-red-600 dark:text-red-400">
            Error
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <button
            onClick={() => navigate("/services")}
            className="btn-spatial-primary mt-6 px-6 py-2.5 text-sm"
          >
            Back to Services
          </button>
        </div>
      </section>
    );
  }

  const content = getServiceContent(service);

  return (
    <section className="min-h-screen bg-page px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-5xl">
        <Link
          to={service?.slug ? `/services/${service.slug}` : "/services"}
          className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-900/10 transition hover:bg-slate-950 hover:text-white dark:bg-[#0c1d2c] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-amber-500 dark:hover:text-slate-950"
        >
          <ArrowLeft size={15} />
          Back to service
        </Link>

        <div className="grid overflow-hidden rounded-2xl bg-white shadow-[0_24px_70px_-34px_rgba(12,29,44,0.18)] ring-1 ring-slate-900/10 lg:grid-cols-[0.85fr_1.15fr] dark:bg-[#0c1d2c] dark:ring-white/10">
          {/* Tailored photographic side panel */}
          <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-8 text-white">
            <img
              src={content.image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover opacity-32"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0c1d2c] via-[#0c1d2c]/78 to-[#0c1d2c]/45" />

            <div className="relative">
              <p className="font-mono text-xs font-medium text-amber-300">
                {content.enquiry.eyebrow}
              </p>
              <h1 className="font-display mt-3 text-3xl font-semibold leading-tight text-white">
                {service?.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {content.enquiry.sideDescription}
              </p>
            </div>

            <div className="relative mt-10 flex items-center gap-2.5 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{content.enquiry.sideNote}</span>
            </div>
          </div>

          {/* Form panel */}
          <form onSubmit={handleSubmit} className="space-y-6 p-8 sm:p-10">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                {content.enquiry.formHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {content.enquiry.formSubtitle}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Selected service
              </label>
              <input
                value={service?.name || ""}
                readOnly
                className="theme-input bg-[#f4f6f8] opacity-85 dark:bg-[#081521]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-300">
                Requirement details
              </label>
              <textarea
                rows={6}
                required
                placeholder={content.enquiry.placeholder}
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                className="theme-input"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={submitting}
              isLoading={submitting}
            >
              {submitting ? "Submitting..." : content.enquiry.buttonLabel}
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
