import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import networkingPhoto from "../../assets/images/editorial/stage_networking.jpg";
import amcPhoto from "../../assets/images/editorial/service_amc.jpg";

const PANELS = [
  {
    id: "network",
    index: "01",
    label: "Network Installation & Fiber",
    kicker: "Structured Cabling · Managed Switching · Wi-Fi",
    description:
      "End-to-end site surveys, clean rack dressing, armored fiber uplinks, and campus wireless architecture built for uninterrupted operations.",
    points: ["Site survey & BOQ", "Rack & fiber deployment", "Testing & handover docs"],
    cta: "Explore network services",
    to: "/services/office-network-installation",
    image: networkingPhoto,
    alt: "Structured blue and black fiber networking cables inside enterprise server rack",
    tint: "from-[#061826]/92 via-[#092438]/65 to-black/35",
  },
  {
    id: "amc",
    index: "02",
    label: "AMC, SLA & Maintenance",
    kicker: "Preventive Care · Priority Dispatch · Audits",
    description:
      "Dedicated local technicians keeping desktops, printers, power backup, and server racks healthy with predictable annual maintenance contracts.",
    points: ["24-hour SLA response", "Quarterly rack audits", "Genuine OEM spares"],
    cta: "Explore AMC plans",
    to: "/services/amc-maintenance",
    image: amcPhoto,
    alt: "IT engineer inspecting fiber patch panel inside server room with diagnostic tablet",
    tint: "from-[#1e1206]/92 via-[#24160b]/60 to-black/35",
  },
];

/**
 * Interactive dual-track full-bleed photographic split curtain.
 * Hovering or focusing either panel smoothly gives it theatrical focus.
 */
export default function ServiceSplitCurtain() {
  const [activeId, setActiveId] = useState("network");

  return (
    <section id="infrastructure" className="bg-[#f4f6f8] pb-2 transition-colors duration-300 dark:bg-[#091724]">
      <div className="mx-auto flex w-full flex-col lg:h-[540px] lg:flex-row">
        {PANELS.map((panel) => {
          const isActive = activeId === panel.id;
          return (
            <div
              key={panel.id}
              onMouseEnter={() => setActiveId(panel.id)}
              onFocus={() => setActiveId(panel.id)}
              style={{ flexGrow: isActive ? 1.38 : 1 }}
              className="group relative flex min-h-[420px] flex-1 basis-0 flex-col justify-end overflow-hidden border-t border-slate-900/10 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] dark:border-white/10 lg:min-h-0 lg:border-r lg:last:border-r-0"
            >
              <img
                src={panel.image}
                alt={panel.alt}
                loading="lazy"
                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out ${
                  isActive ? "scale-[1.04]" : "scale-100"
                }`}
              />

              <div
                className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-500 ${panel.tint} ${
                  isActive ? "opacity-100" : "opacity-85"
                }`}
              />

              <div className="relative z-10 flex h-full flex-col justify-between p-7 sm:p-10 lg:p-12">
                <div className="flex items-center justify-between text-xs font-mono text-white/75">
                  <span>{panel.index}</span>
                  <span>{panel.kicker}</span>
                </div>

                <div className="max-w-xl">
                  <h2 className="font-display text-balance text-3xl font-semibold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
                    {panel.label}
                  </h2>

                  <p className="mt-4 text-sm leading-relaxed text-slate-200 sm:text-base">
                    {panel.description}
                  </p>

                  <p className="mt-5 font-mono text-xs text-amber-300/95">
                    {panel.points.join("  ·  ")}
                  </p>

                  <Link
                    to={panel.to}
                    className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                  >
                    {panel.cta}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
