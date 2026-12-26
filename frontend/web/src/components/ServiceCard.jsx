import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Lock } from "lucide-react";

const SERVICE_META = {
  "office-network-installation": "Site survey · Structured setup · Wi-Fi & LAN",
  "amc-maintenance": "Preventive checks · Priority support · SLA reports",
  "repairs-troubleshooting": "Diagnostics · On-site support · Genuine parts",
  "enterprise-it-solutions": "Procurement · Deployment · Managed support",
  "web-development": "Websites · Web apps · Deployment",
};

export default function ServiceCard({ service, index, isAuthenticated }) {
  const canShowRate = isAuthenticated || service.showRateToGuests;
  const metaLine =
    SERVICE_META[service.slug] || "Assessment · Quotation · Support";
  const num = String((index ?? 0) + 1).padStart(2, "0");

  return (
    <article className="group relative flex flex-col justify-between bg-white p-7 transition-colors duration-300 hover:bg-[#f8fafc] dark:bg-[#0c1c2b] dark:hover:bg-[#12273a] sm:p-9">
      {/* Top hover reveal hairline */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-[#145b7d] to-amber-500 transition-transform duration-300 group-hover:scale-x-100"
      />

      <div>
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-[#c2640c] dark:text-amber-400">{num}</span>
            {service.category ? ` / ${service.category}` : ""}
          </span>

          {canShowRate ? (
            <span className="tabular-nums-mono text-sm font-semibold text-slate-950 dark:text-white">
              {service.rateLabel}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Lock className="h-3.5 w-3.5" />
              Sign in for rate
            </span>
          )}
        </div>

        <Link to={`/services/${service.slug}`} className="mt-5 block">
          <h3 className="font-display text-2xl font-semibold tracking-tight text-slate-950 transition-colors group-hover:text-[#145b7d] dark:text-white dark:group-hover:text-amber-300">
            {service.name}
          </h3>
        </Link>

        <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {service.description}
        </p>

        <p className="mt-5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {metaLine}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/8 pt-5 dark:border-white/10">
        <Link
          to={`/services/${service.slug}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 transition-colors hover:text-[#145b7d] dark:text-slate-200 dark:hover:text-amber-400"
        >
          View scope
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>

        {isAuthenticated ? (
          <Link
            to={`/services/enquiry/${service.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0c1d2c] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#145b7d] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            Request Service
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0c1d2c] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#145b7d] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            Sign in
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </article>
  );
}
