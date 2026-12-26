import { useEffect } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ArrowRight, X } from "lucide-react";

/**
 * Dark blurred-backdrop slide-over product detail drawer matching HardwarePhotoStage.jsx.
 * Presents top edge-to-edge image melting into #0c1d2c, amber mono kicker, bold white heading,
 * hairline divide-y spec ledger, and side-by-side rounded-full primary (amber) + secondary CTAs.
 */
export default function ProductSpecDrawer({
  open,
  onClose,
  image,
  imageAlt,
  imageMode = "studio",
  indexLabel,
  kicker,
  title,
  description,
  specs = [],
  primaryAction,
  secondaryAction,
  extraContent,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <Motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm dark:bg-black/70"
          />

          <Motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-spec-drawer-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-slate-900/10 bg-white text-slate-950 shadow-2xl dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white"
          >
            {/* Edge-to-edge top media stage */}
            <div
              className={`relative aspect-[16/10] w-full shrink-0 overflow-hidden ${
                imageMode === "editorial" ? "bg-[#081521]" : "bg-[#f2f5f8]"
              }`}
            >
              {imageMode === "editorial" ? (
                <img
                  src={image}
                  alt={imageAlt || title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-8 pb-12">
                  <img
                    src={image}
                    alt={imageAlt || title}
                    className="max-h-full max-w-full object-contain mix-blend-multiply"
                  />
                </div>
              )}

              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 ${
                  imageMode === "editorial"
                    ? "bg-gradient-to-t from-white/30 via-transparent to-black/20 dark:from-[#0c1d2c] dark:via-[#0c1d2c]/15 dark:to-black/25"
                    : "bg-gradient-to-t from-white via-white/15 to-transparent dark:from-[#0c1d2c] dark:via-[#0c1d2c]/15 dark:to-black/25"
                }`}
              />

              <button
                type="button"
                onClick={onClose}
                aria-label="Close specifications"
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/15 bg-white/85 text-slate-900 backdrop-blur-md transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/25 dark:bg-black/50 dark:text-white dark:hover:border-amber-400 dark:hover:bg-amber-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body & Spec Ledger */}
            <div className="flex flex-1 flex-col p-7 sm:p-8">
              {(indexLabel || kicker) && (
                <p className="font-mono text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
                  {indexLabel}
                  {indexLabel && kicker ? " · " : ""}
                  {kicker}
                </p>
              )}

              <h2
                id="product-spec-drawer-title"
                className="font-display mt-2 text-3xl font-semibold leading-tight tracking-tight text-slate-950 dark:text-white"
              >
                {title}
              </h2>

              {description && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {description}
                </p>
              )}

              {specs.length > 0 && (
                <dl className="mt-7 divide-y divide-slate-900/10 border-y border-slate-900/10 dark:divide-white/10 dark:border-white/10">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <dt className="text-slate-500 dark:text-slate-400">{spec.label}</dt>
                      <dd className="tabular-nums-mono text-right font-medium text-slate-950 dark:text-white">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {extraContent && <div className="mt-6">{extraContent}</div>}

              {(primaryAction || secondaryAction) && (
                <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
                  {primaryAction && (
                    <button
                      type="button"
                      onClick={primaryAction.onClick}
                      disabled={primaryAction.disabled}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50"
                    >
                      {primaryAction.label}
                      {primaryAction.icon ?? <ArrowRight className="h-4 w-4" />}
                    </button>
                  )}
                  {secondaryAction && (
                    <button
                      type="button"
                      onClick={secondaryAction.onClick}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-900/15 px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-amber-500/60 dark:border-white/20 dark:text-white dark:hover:border-white/50"
                    >
                      {secondaryAction.label}
                    </button>
                  )}
                </div>
              )}
            </div>
          </Motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
