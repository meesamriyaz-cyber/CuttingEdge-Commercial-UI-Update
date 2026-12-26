import { useEffect, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowUpRight, X } from "lucide-react";
import { Link } from "react-router-dom";

import laptopPhoto from "../../assets/images/editorial/stage_laptop.jpg";
import workstationPhoto from "../../assets/images/editorial/stage_workstation.jpg";
import printerPhoto from "../../assets/images/editorial/stage_printer.jpg";
import networkingPhoto from "../../assets/images/editorial/stage_networking.jpg";
import upsPhoto from "../../assets/images/editorial/stage_ups.jpg";

const BENTO_ITEMS = [
  {
    id: "laptops",
    index: "01",
    label: "Enterprise Ultrabooks",
    kicker: "HP · Dell · Lenovo",
    summary:
      "Commercial-grade laptops imaged, asset-tagged, and delivered with OEM onsite warranty and GeM SKU mapping.",
    specs: [
      { label: "Warranty", value: "3-Year OEM Onsite" },
      { label: "Deployment", value: "Fleet & Individual" },
      { label: "Procurement", value: "GeM & Direct Order" },
      { label: "Region", value: "Kashmir Division" },
    ],
    spanClass: "md:col-span-7 min-h-[340px] lg:min-h-[440px]",
    image: laptopPhoto,
    alt: "Brushed aluminum enterprise laptop lit against dark obsidian slate",
  },
  {
    id: "workstations",
    index: "02",
    label: "Tower & Desk Compute",
    kicker: "CAD · GIS · Research Labs",
    summary:
      "High-memory workstations and departmental desktops configured for demanding institutional and engineering workloads.",
    specs: [
      { label: "Memory", value: "ECC Ready Builds" },
      { label: "Support", value: "Onsite Parts & Labour" },
      { label: "Procurement", value: "Custom Tenders & BOQ" },
      { label: "Accessories", value: "Monitors & UPS Bundles" },
    ],
    spanClass: "md:col-span-5 min-h-[340px] lg:min-h-[440px]",
    image: workstationPhoto,
    alt: "Matte black enterprise workstation tower with frameless monitor on walnut desk",
  },
  {
    id: "networking",
    index: "03",
    label: "Structured LAN & Fiber",
    kicker: "PoE+ · Campus Backbone",
    summary:
      "Managed PoE+ switches, armored fiber uplinks, structured server racks, and enterprise Wi-Fi built for zero-downtime sites.",
    specs: [
      { label: "Topology", value: "Rack, Fiber & Wi-Fi 6" },
      { label: "Commissioning", value: "Certified Cabling" },
      { label: "Coverage", value: "Campuses & Secretariats" },
      { label: "Monitoring", value: "Optional AMC Audits" },
    ],
    spanClass: "md:col-span-5 min-h-[300px] lg:min-h-[340px]",
    image: networkingPhoto,
    alt: "Organized enterprise server and structured fiber networking rack",
  },
  {
    id: "printers",
    index: "04",
    label: "Office Imaging Fleet",
    kicker: "Laser MFP · Duplex",
    summary:
      "High-duty network MFPs, scanners, and managed toner programs tailored for government offices and banks.",
    specs: [
      { label: "Print Mode", value: "Duplex Network Laser" },
      { label: "Supplies", value: "Genuine OEM Toners" },
      { label: "Efficiency", value: "Low Cost Per Page" },
      { label: "Service", value: "On-Call Preventive Care" },
    ],
    spanClass: "md:col-span-4 min-h-[300px] lg:min-h-[340px]",
    image: printerPhoto,
    alt: "Modern multifunction office laser printer on dark architectural pedestal",
  },
  {
    id: "ups",
    index: "05",
    label: "Clean Power Backup",
    kicker: "Online Sine-Wave UPS",
    summary:
      "Online double-conversion UPS systems and battery cabinets engineered for stable Valley power resilience.",
    specs: [
      { label: "Waveform", value: "Pure Sine-Wave Online" },
      { label: "Protection", value: "Surge & Brownout" },
      { label: "Runtime", value: "Scalable Battery Banks" },
      { label: "Brands", value: "Microtek & Enterprise OEMs" },
    ],
    spanClass: "md:col-span-3 min-h-[300px] lg:min-h-[340px]",
    image: upsPhoto,
    alt: "Matte black enterprise online UPS power backup unit and battery cabinet",
  },
];

/**
 * Full-bleed darkroom photographic Bento mosaic.
 * Every tile presents dramatic studio hardware photography edge-to-edge
 * and opens a crisp architectural quick-spec slide-over drawer on click.
 */
export default function HardwarePhotoStage() {
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    if (!selected) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section
      id="hardware-showcase"
      className="bg-[#f4f6f8] py-20 text-slate-950 transition-colors duration-300 dark:bg-gradient-to-b dark:from-[#0c1d2c] dark:to-[#091724] dark:text-white sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
              Hardware Portfolio
            </p>
            <h2 className="font-display text-balance mt-3 text-[clamp(2rem,4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-slate-950 dark:text-white">
              Built for institutional uptime.
            </h2>
          </div>

          <div className="flex flex-col items-start gap-3 md:items-end">
            <p className="max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400 md:text-right">
              Select any hardware discipline to inspect warranty, procurement, and deployment specifications.
            </p>
            <Link
              to="/products-guest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-950 transition-colors hover:text-amber-700 dark:text-white dark:hover:text-amber-400"
            >
              View full catalogue
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Asymmetric photographic Bento mosaic */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {BENTO_ITEMS.map((item, idx) => (
            <Motion.button
              key={item.id}
              type="button"
              onClick={() => setSelected(item)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`group relative overflow-hidden rounded-2xl bg-[#12273a] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${item.spanClass}`}
            >
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              />

              {/* Measured scrim for WCAG AA legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10 transition-opacity duration-300 group-hover:from-black/95" />

              {/* Subtle top-right affordance */}
              <div className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white backdrop-blur-md transition-all duration-300 group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </div>

              {/* Bottom editorial caption directly over photo */}
              <div className="relative z-10 flex h-full flex-col justify-end p-6 sm:p-7">
                <p className="font-mono text-[11px] font-medium text-amber-300/95">
                  {item.index} · {item.kicker}
                </p>
                <h3 className="font-display mt-2 text-2xl font-semibold tracking-tight text-white sm:text-[1.7rem]">
                  {item.label}
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300 line-clamp-2">
                  {item.summary}
                </p>
              </div>

              {/* Razor amber bottom rule on hover */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-amber-600 to-amber-400 transition-transform duration-500 group-hover:scale-x-100"
              />
            </Motion.button>
          ))}
        </div>
      </div>

      {/* Hardware Quick-Spec Slide-Over Drawer */}
      <AnimatePresence>
        {selected && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <Motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm dark:bg-black/70"
            />
            <Motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="drawer-hardware-title"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-slate-900/10 bg-white text-slate-950 shadow-2xl dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white"
            >
              <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#081521]">
                <img
                  src={selected.image}
                  alt={selected.alt}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/25 via-transparent to-black/25 dark:from-[#0c1d2c] dark:via-transparent dark:to-black/30" />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close specifications"
                  className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-slate-900/15 bg-white/85 text-slate-900 backdrop-blur-md transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/20 dark:bg-black/45 dark:text-white dark:hover:bg-amber-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <p className="font-mono text-xs text-amber-700 dark:text-amber-400">
                  {selected.index} · {selected.kicker}
                </p>
                <h3
                  id="drawer-hardware-title"
                  className="font-display mt-2 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white"
                >
                  {selected.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {selected.summary}
                </p>

                <dl className="mt-8 divide-y divide-slate-900/10 border-y border-slate-900/10 dark:divide-white/10 dark:border-white/10">
                  {selected.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <dt className="text-slate-500 dark:text-slate-400">{spec.label}</dt>
                      <dd className="tabular-nums-mono font-medium text-slate-950 dark:text-white">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row">
                  <Link
                    to="/products-guest"
                    onClick={() => setSelected(null)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    Browse catalogue
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setSelected(null)}
                    className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-900/15 px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:border-amber-500/60 dark:border-white/20 dark:text-white dark:hover:border-white/50"
                  >
                    Request quote
                  </Link>
                </div>
              </div>
            </Motion.aside>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
