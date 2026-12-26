import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

/**
 * Unified Kashmiri Dal-Slate architectural header used across inner pages.
 * Bridges the twilight landing page atmosphere with calm, scannable chalk content.
 */
export default function PageHeader({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "",
  backTo,
  backLabel,
  meta,
  actions,
  rightSlot,
  variant = "compact",
  className = "",
}) {
  const isPhoto = variant === "photo" && Boolean(image);
  const paddingClass = isPhoto
    ? "px-6 py-9 sm:px-9 sm:py-12 lg:px-11 lg:py-14"
    : "px-6 py-7 sm:px-9 sm:py-9 lg:px-11";

  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] text-white shadow-[0_18px_48px_-24px_rgba(12,29,44,0.45)] ring-1 ring-white/10 ${className}`}
    >
      {/* Subtle twilight ambient tint matching the landing page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#1e7aa3]/20 blur-3xl"
      />

      {/* Optional masked editorial photograph */}
      {image && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <img
            src={image}
            alt={imageAlt}
            className={`h-full w-full object-cover object-center ${
              isPhoto ? "opacity-32" : "opacity-18"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0c1d2c] via-[#0c1d2c]/88 to-[#0c1d2c]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c1d2c]/90 via-transparent to-[#0c1d2c]/45" />
        </div>
      )}

      <div className={`relative z-10 ${paddingClass}`}>
        {backTo && (
          <Link
            to={backTo}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition-colors hover:text-amber-300"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{backLabel || "Back"}</span>
          </Link>
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl min-w-0">
            {eyebrow && (
              <p className="font-mono text-xs font-medium text-amber-300/95">
                {eyebrow}
              </p>
            )}
            <h1
              className={`font-display text-balance font-semibold tracking-[-0.03em] text-white ${
                eyebrow ? "mt-2" : ""
              } ${
                isPhoto
                  ? "text-[clamp(1.85rem,3.4vw,2.85rem)] leading-[1.08]"
                  : "text-[clamp(1.6rem,2.6vw,2.25rem)] leading-[1.12]"
              }`}
            >
              {title}
            </h1>
            {description && (
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                {description}
              </p>
            )}
            {meta && (
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-300/90">
                {meta}
              </div>
            )}
            {actions && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {actions}
              </div>
            )}
          </div>

          {rightSlot && (
            <div className="shrink-0 lg:text-right">{rightSlot}</div>
          )}
        </div>
      </div>

      {/* Subtle Kashmiri Khatamband hairline rule along bottom edge */}
      <div
        aria-hidden="true"
        className="khatamband-divider relative z-10 opacity-80"
      />
    </div>
  );
}
