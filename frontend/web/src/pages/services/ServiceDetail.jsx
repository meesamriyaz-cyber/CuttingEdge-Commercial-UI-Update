import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../../api/client";
import { useAuthStore } from "../../store/authStore";
import {
  ArrowLeft,
  ArrowUpRight,
  ClipboardCheck,
  LogIn,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import serviceAmcImg from "../../assets/images/editorial/service_amc.jpg";
import PageHeader from "../../components/PageHeader";

const SERVICE_POINTS = [
  {
    icon: ClipboardCheck,
    title: "Site Assessment",
    body: "Requirement assessment and clear scope confirmation by our Srinagar engineers.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Proposal",
    body: "Detailed quotation or annual maintenance proposal issued before any work begins.",
  },
  {
    icon: Wrench,
    title: "Tracked Execution",
    body: "Real-time service status and quote updates directly inside your workspace.",
  },
];

export default function ServiceDetail() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    async function loadService() {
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
        if (!res.ok) throw new Error(data.message || "Service not found");
        setService(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadService();
  }, [slug]);

  if (loading) {
    return (
      <section className="min-h-screen bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="shimmer-skeleton h-72 w-full rounded-2xl" />
          <div className="grid gap-5 md:grid-cols-3">
            <div className="shimmer-skeleton h-36 rounded-2xl" />
            <div className="shimmer-skeleton h-36 rounded-2xl" />
            <div className="shimmer-skeleton h-36 rounded-2xl" />
          </div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="min-h-screen bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-lg rounded-2xl bg-white p-10 text-center shadow-[0_18px_50px_-28px_rgba(12,29,44,0.14)] ring-1 ring-red-200/80 dark:bg-[#0c1d2c] dark:ring-red-900/40">
          <h1 className="font-display text-2xl font-bold text-red-700 dark:text-red-300">
            Service unavailable
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{error}</p>
          <Link
            to="/services"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            <ArrowLeft size={16} />
            Back to services
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <PageHeader
        variant="photo"
        image={serviceAmcImg}
        imageAlt=""
        backTo="/services"
        backLabel="All services"
        eyebrow={service.category || "Professional Service"}
        title={service.name}
        description={service.longDescription || service.description}
        rightSlot={
          <div className="rounded-2xl bg-white/[0.08] px-6 py-4 text-left backdrop-blur-md ring-1 ring-white/15 lg:min-w-[260px]">
            <p className="font-mono text-xs text-slate-300">Indicative pricing</p>
            <p className="font-display mt-1.5 text-2xl font-semibold text-white">
              {user || service.showRateToGuests
                ? service.rateLabel || "Quote based"
                : "Sign in to view"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Final estimate depends on scope, site location across J&amp;K, and SLA tier.
            </p>
          </div>
        }
      />

      {/* Main Content */}
      <div className="space-y-8">
        <div className="grid gap-5 md:grid-cols-3">
          {SERVICE_POINTS.map(({ icon: Icon, title, body }, index) => (
            <div
              key={title}
              className="rounded-2xl bg-white p-6 shadow-[0_12px_36px_-24px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:ring-white/10"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-amber-500 dark:text-slate-950">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="tabular-nums-mono text-xs font-semibold text-slate-400">
                  0{index + 1}
                </span>
              </div>
              <h2 className="font-display mt-5 text-lg font-bold text-slate-950 dark:text-white">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {body}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-[0_18px_50px_-30px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 sm:flex-row sm:items-center sm:justify-between sm:p-8 dark:bg-[#0c1d2c] dark:ring-white/10">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              Ready to initiate this service?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              {user
                ? "Share your site details and receive a tailored quotation in your workspace."
                : "Sign in to submit your requirement and track quote updates."}
            </p>
          </div>

          <Link
            to={user ? `/services/enquiry/${service.slug}` : "/login"}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-amber-500 px-7 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
          >
            {user ? "Request Service" : "Sign in to continue"}
            {user ? <ArrowUpRight className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
          </Link>
        </div>
      </div>
    </section>
  );
}
