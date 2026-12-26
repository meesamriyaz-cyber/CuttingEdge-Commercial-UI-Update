import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import { ArrowUpRight, Check, Layers, X } from "lucide-react";

import {
  WEB_DEV_CAPABILITIES,
  WEB_DEV_DEMOS,
  WEB_DEV_DEMO_CATEGORIES,
} from "../data/serviceContent";

function DemoImage({ src, alt, title, className = "" }) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0c1d2c] via-[#142c42] to-[#0a1926] p-6 text-center text-slate-300 ${className}`}
      >
        <Layers className="h-8 w-8 text-amber-400/80" />
        <p className="mt-3 text-xs font-medium text-slate-200">{title}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function WebDevGallery({ isAuthenticated, serviceSlug = "web-development" }) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedDemo, setSelectedDemo] = useState(null);

  const visibleDemos =
    activeCategory === "All"
      ? WEB_DEV_DEMOS
      : WEB_DEV_DEMOS.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (!selectedDemo) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedDemo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedDemo]);

  function handleRequestSimilar(demo) {
    setSelectedDemo(null);
    if (isAuthenticated) {
      navigate(`/services/enquiry/${serviceSlug}`, {
        state: { prefill: demo.enquiryPrompt },
      });
    } else {
      navigate("/login");
    }
  }

  return (
    <div className="space-y-12">
      {/* Capabilities overview — clean hairline strip, no nested card boxes */}
      <div className="grid gap-6 border-b border-slate-900/10 pb-8 dark:border-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {WEB_DEV_CAPABILITIES.map((cap, idx) => (
          <div key={cap.title}>
            <span className="tabular-nums-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
              0{idx + 1}
            </span>
            <h2 className="font-display mt-1 text-sm font-semibold text-slate-950 dark:text-white">
              {cap.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {cap.text}
            </p>
          </div>
        ))}
      </div>

      {/* Apps & Client Demos Gallery */}
      <section aria-labelledby="webdev-gallery-heading" className="space-y-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
              Apps &amp; Demo Gallery
            </p>
            <h2
              id="webdev-gallery-heading"
              className="font-display text-balance mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-4xl"
            >
              Sample web apps and site architectures
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Explore concept demos and reference builds across e-commerce, dashboards, institutional portals, and business websites. Select any preview to inspect scope or request a similar build.
            </p>
          </div>

          <p className="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400">
            <span className="tabular-nums-mono font-semibold text-slate-950 dark:text-white">
              {visibleDemos.length}
            </span>{" "}
            {visibleDemos.length === 1 ? "showcase" : "showcases"}
          </p>
        </div>

        {/* Interactive category filter tabs */}
        <div
          role="tablist"
          aria-label="Filter web demos by type"
          className="flex items-center gap-1 overflow-x-auto border-b border-slate-900/10 pb-px dark:border-white/10"
        >
          {WEB_DEV_DEMO_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const count =
              category === "All"
                ? WEB_DEV_DEMOS.length
                : WEB_DEV_DEMOS.filter((d) => d.category === category).length;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative shrink-0 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isActive
                    ? "text-slate-950 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <span>{category}</span>
                <span className="tabular-nums-mono ml-1.5 text-xs text-slate-400 dark:text-slate-500">
                  {count}
                </span>
                {isActive && (
                  <Motion.span
                    layoutId="webdev-demo-filter-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-3 bottom-0 h-[2px] bg-amber-500"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Responsive gallery grid — lead item featured on desktop when showing All */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
          {visibleDemos.map((demo, idx) => {
            const isFeatured = activeCategory === "All" && idx === 0;
            const spanClass = isFeatured
              ? "md:col-span-2 lg:col-span-7"
              : activeCategory === "All" && idx === 1
                ? "md:col-span-1 lg:col-span-5"
                : "md:col-span-1 lg:col-span-4";

            return (
              <Motion.article
                key={demo.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className={`group flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-900/10 transition-shadow duration-200 hover:shadow-[0_18px_44px_-26px_rgba(12,29,44,0.22)] dark:bg-[#0c1d2c] dark:ring-white/10 dark:hover:shadow-[0_18px_44px_-24px_rgba(0,0,0,0.65)] ${spanClass}`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedDemo(demo)}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#0a1926] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500 lg:aspect-[16/11]"
                >
                  <DemoImage
                    src={demo.image}
                    alt={demo.imageAlt}
                    title={demo.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-95" />
                  <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md transition-colors duration-200 group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                  <span className="tabular-nums-mono absolute bottom-3.5 left-4 text-xs font-medium text-white/90">
                    {demo.index} · {demo.typeLabel}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-amber-700 dark:text-amber-400">
                      {demo.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums-mono">{demo.deliveryWindow} typical build</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedDemo(demo)}
                    className="mt-2.5 text-left focus-visible:outline-none"
                  >
                    <h3 className="font-display text-xl font-semibold tracking-tight text-slate-950 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                      {demo.title}
                    </h3>
                  </button>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {demo.summary}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-900/10 pt-4 dark:border-white/10">
                    <button
                      type="button"
                      onClick={() => setSelectedDemo(demo)}
                      className="text-xs font-semibold text-slate-900 transition-colors hover:text-amber-700 dark:text-slate-200 dark:hover:text-amber-300"
                    >
                      Inspect preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequestSimilar(demo)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 transition-colors hover:text-amber-600 dark:text-amber-400 dark:hover:text-amber-300"
                    >
                      Request similar build
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Motion.article>
            );
          })}
        </div>
      </section>

      {/* Lightbox / Demo Inspector Modal */}
      <AnimatePresence>
        {selectedDemo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSelectedDemo(null)}
              className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm dark:bg-black/80"
            />
            <Motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="demo-preview-title"
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 12 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white text-slate-950 shadow-2xl ring-1 ring-slate-900/10 dark:bg-[#0c1d2c] dark:text-white dark:ring-white/10 lg:flex-row"
            >
              <button
                type="button"
                onClick={() => setSelectedDemo(null)}
                aria-label="Close preview"
                className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/15 bg-white/90 text-slate-900 backdrop-blur-md transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/20 dark:bg-black/55 dark:text-white dark:hover:bg-amber-400"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[4/3] w-full shrink-0 bg-[#081521] lg:aspect-auto lg:w-[54%]">
                <DemoImage
                  src={selectedDemo.image}
                  alt={selectedDemo.imageAlt}
                  title={selectedDemo.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col overflow-y-auto p-6 sm:p-8">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-amber-700 dark:text-amber-400">
                    {selectedDemo.category}
                  </span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{selectedDemo.typeLabel}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span className="tabular-nums-mono">{selectedDemo.deliveryWindow}</span>
                </p>

                <h3
                  id="demo-preview-title"
                  className="font-display mt-2.5 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white"
                >
                  {selectedDemo.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selectedDemo.summary}
                </p>

                <div className="mt-6 border-t border-slate-900/10 pt-5 dark:border-white/10">
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    Key capabilities
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                    {selectedDemo.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="mt-5 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {selectedDemo.stack}
                </p>

                <div className="mt-auto flex flex-col gap-3 pt-7 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => handleRequestSimilar(selectedDemo)}
                    className="inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    {isAuthenticated ? "Request similar build" : "Sign in to request"}
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedDemo(null)}
                    className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-slate-900/15 px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-amber-500/60 dark:border-white/20 dark:text-white dark:hover:border-white/50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </Motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
