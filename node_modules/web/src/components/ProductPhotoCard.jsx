import { motion as Motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/**
 * Darkroom photographic tile matching HardwarePhotoStage.jsx.
 * - imageMode="editorial": full-bleed dark-lit object-cover photo with deep bottom scrim
 * - imageMode="studio": clean studio plate melted seamlessly into the deep Dal-Slate caption band
 *   so white-background product cutouts look crisp and intentional inside the dark card.
 */
export default function ProductPhotoCard({
  indexLabel,
  kicker,
  title,
  description,
  image,
  imageAlt,
  imageMode = "studio",
  onClick,
  onOpenFull,
  topLeftExtra,
  topRightExtra,
  footerMeta,
  footerAction,
  aspectClass = "min-h-[340px]",
  animationDelay = 0,
}) {
  const isEditorial = imageMode === "editorial";

  return (
    <Motion.article
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.45,
        delay: Math.min(animationDelay, 0.35),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
        isEditorial
          ? "border-slate-900/12 bg-[#0c1d2c] text-white shadow-[0_14px_40px_-24px_rgba(12,29,44,0.28)] dark:border-white/10 dark:shadow-[0_18px_48px_-28px_rgba(2,6,23,0.75)]"
          : "border-slate-900/10 bg-white text-slate-950 shadow-[0_12px_36px_-22px_rgba(12,29,44,0.12)] dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white dark:shadow-[0_18px_48px_-28px_rgba(2,6,23,0.75)]"
      } hover:border-amber-500/45 dark:hover:border-amber-400/35 ${
        onClick ? "cursor-pointer" : ""
      } ${aspectClass}`}
    >
      {isEditorial ? (
        <>
          <img
            src={image}
            alt={imageAlt || title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-black/10 transition-opacity duration-300 group-hover:from-black/95" />
        </>
      ) : (
        <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-[#f2f5f8]">
          <div className="flex h-full w-full items-center justify-center p-6 pb-8">
            <img
              src={image}
              alt={imageAlt || title}
              loading="lazy"
              className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.06]"
            />
          </div>
          {/* Soft vignette melting studio photo into white (light) or #0c1d2c (dark) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/65 to-transparent dark:from-[#0c1d2c] dark:via-[#0c1d2c]/65 dark:to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_52%,rgba(12,29,44,0.08)_100%)] dark:bg-[radial-gradient(circle_at_50%_40%,transparent_48%,rgba(11,28,44,0.28)_100%)]"
          />
        </div>
      )}

      {/* Top row actions */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-4">
        <div className="pointer-events-auto flex items-center gap-2">
          {topLeftExtra}
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          {topRightExtra}
          <button
            type="button"
            onClick={(e) => {
              if (onOpenFull) {
                e.stopPropagation();
                onOpenFull();
              }
            }}
            aria-label={`Open ${title}`}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 group-hover:border-amber-500 group-hover:bg-amber-500 group-hover:text-slate-950 ${
              isEditorial
                ? "border-white/25 bg-[#07131e]/65 text-white"
                : "border-slate-900/15 bg-white/85 text-slate-800 dark:border-white/25 dark:bg-[#07131e]/65 dark:text-white"
            }`}
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      {/* Bottom editorial caption */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-end p-6 ${
          isEditorial ? "pt-24" : "pt-2"
        }`}
      >
        {(indexLabel || kicker) && (
          <p
            className={`truncate font-mono text-[11px] font-medium tracking-wide ${
              isEditorial
                ? "text-amber-300/95"
                : "text-amber-700 dark:text-amber-300/95"
            }`}
          >
            {indexLabel}
            {indexLabel && kicker ? " · " : ""}
            {kicker}
          </p>
        )}

        <h3
          className={`font-display mt-2 line-clamp-2 text-[1.35rem] font-semibold leading-[1.18] tracking-tight ${
            isEditorial ? "text-white" : "text-slate-950 dark:text-white"
          }`}
        >
          {title}
        </h3>

        {description && (
          <p
            className={`mt-2 line-clamp-2 text-sm leading-relaxed ${
              isEditorial
                ? "text-slate-300/90"
                : "text-slate-600 dark:text-slate-300/90"
            }`}
          >
            {description}
          </p>
        )}

        {(footerMeta || footerAction) && (
          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <div className="min-w-0 truncate">{footerMeta}</div>
            {footerAction && (
              <div
                className="shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                {footerAction}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Signature razor amber bottom rule on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-amber-600 to-amber-400 transition-transform duration-500 group-hover:scale-x-100"
      />
    </Motion.article>
  );
}
