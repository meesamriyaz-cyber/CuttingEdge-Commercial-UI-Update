import { motion as Motion } from "framer-motion";
import kashmirHeroPhoto from "../assets/images/editorial/kashmir_tech_hero.jpg";

export default function HeroLeftContent({
  eyebrow = "Srinagar · Kashmir Division",
  heading = "One workspace for hardware, tenders, and service.",
  description = "Sign in once to place private orders, manage government quotations, or track active AMC maintenance requests.",
}) {
  return (
    <Motion.section
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex h-full min-h-[520px] flex-col justify-end overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-8 text-white lg:p-10"
    >
      <img
        src={kashmirHeroPhoto}
        alt="Executive IT workspace overlooking Dal Lake and snow-capped Himalayas at twilight"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0a1926]/95 via-[#0c1d2c]/55 to-[#0a1926]/20"
      />
      <div className="khatamband-divider absolute inset-x-0 bottom-0 z-10 opacity-85" />

      <div className="relative z-10 max-w-md">
        <p className="font-mono text-xs font-medium text-amber-300">
          {eyebrow}
        </p>
        <h2 className="font-display text-balance mt-3 text-3xl font-semibold leading-[1.08] tracking-tight text-white lg:text-4xl">
          {heading}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-200/90">
          {description}
        </p>

        <div className="mt-8 grid grid-cols-2 gap-6 border-t border-white/15 pt-5 text-xs">
          <div>
            <p className="font-semibold text-white">Direct Commerce</p>
            <p className="mt-1 text-slate-300">Cart, checkout &amp; GST invoices</p>
          </div>
          <div>
            <p className="font-semibold text-white">GeM Procurement</p>
            <p className="mt-1 text-slate-300">Enquiries, quotes &amp; AMC care</p>
          </div>
        </div>
      </div>
    </Motion.section>
  );
}
