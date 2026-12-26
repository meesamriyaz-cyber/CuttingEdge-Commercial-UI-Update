import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { API_URL } from "../../api/client";
import { useAuthStore } from "../../store/authStore";
import { ArrowLeft, ArrowUpRight, LogIn } from "lucide-react";
import PageHeader from "../../components/PageHeader";
import WebDevGallery from "../../components/WebDevGallery";
import { getServiceContent } from "../../data/serviceContent";

export default function ServiceDetail() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    let active = true;

    async function loadService() {
      setLoading(true);
      setError("");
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
        if (active) setService(data);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadService();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <section className="min-h-screen bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1440px] space-y-6 px-1 sm:px-4 lg:px-8">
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

  const content = getServiceContent(service);
  const isWebDev = service?.slug === "web-development";

  return (
    <section className="mx-auto min-h-screen max-w-[1440px] space-y-10 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <PageHeader
        variant="photo"
        image={content.image}
        imageAlt={content.imageAlt}
        backTo="/services"
        backLabel="All services"
        eyebrow={service.category || "Professional Service"}
        title={service.name}
        description={service.longDescription || service.description}
        actions={
          isWebDev ? (
            <>
              <Link
                to={user ? `/services/enquiry/${service.slug}` : "/login"}
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                {user ? content.cta.buttonLabel : "Sign in to request quote"}
                {user ? <ArrowUpRight className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
              </Link>
              <a
                href="#webdev-gallery-heading"
                className="inline-flex items-center gap-1.5 whitespace-nowrap border-b border-white/40 pb-1 text-sm font-semibold text-white transition-colors hover:border-amber-400 hover:text-amber-300"
              >
                Browse demo gallery
              </a>
            </>
          ) : null
        }
        rightSlot={
          <div className="rounded-2xl bg-white/[0.08] px-6 py-4 text-left backdrop-blur-md ring-1 ring-white/15 lg:min-w-[260px]">
            <p className="font-mono text-xs text-slate-300">Indicative pricing</p>
            <p className="font-display mt-1.5 text-2xl font-semibold text-white">
              {user || service.showRateToGuests
                ? service.rateLabel || "Quote based"
                : "Sign in to view"}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {content.pricingNote}
            </p>
          </div>
        }
      />

      {/* Web Development dedicated showcase gallery */}
      {isWebDev && (
        <WebDevGallery
          isAuthenticated={Boolean(user)}
          serviceSlug={service.slug}
        />
      )}

      {/* Tailored service process cards */}
      <div className="space-y-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
            Process
          </p>
          <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {content.stepsHeading}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {content.stepsSubheading}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {content.steps.map(({ icon: Icon, title, body }, index) => (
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
              <h3 className="font-display mt-5 text-lg font-bold text-slate-950 dark:text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {body}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Tailored quote CTA */}
      <div className="flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-[0_18px_50px_-30px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 sm:flex-row sm:items-center sm:justify-between sm:p-8 dark:bg-[#0c1d2c] dark:ring-white/10">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            {content.cta.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {user ? content.cta.authenticatedCopy : content.cta.guestCopy}
          </p>
        </div>

        <Link
          to={user ? `/services/enquiry/${service.slug}` : "/login"}
          className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-amber-500 px-7 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
        >
          {user ? content.cta.buttonLabel : "Sign in to continue"}
          {user ? <ArrowUpRight className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
        </Link>
      </div>
    </section>
  );
}
