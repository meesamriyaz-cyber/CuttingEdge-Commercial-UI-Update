import { motion as Motion } from "framer-motion";

import teachmint from "../assets/images/teachmint-x.webp";
import microtek from "../assets/images/microtek.png";
import ocimum from "../assets/images/ocimum.png";
import promark from "../assets/images/promark.png";
import hp from "../assets/images/hp.jpg";
import dell from "../assets/images/dell.png";
import benq from "../assets/images/benq.png";
import lenovo from "../assets/images/lenovo.png";
import asus from "../assets/images/asus.png";
import realme from "../assets/images/realme.jpg";
import mi from "../assets/images/mi.png";

const PUBLIC_BRANDS = [
  { src: teachmint, name: "Teachmint" },
  { src: microtek, name: "Microtek" },
  { src: ocimum, name: "Ocimum" },
  { src: promark, name: "Promark" },
  { src: hp, name: "HP" },
  { src: dell, name: "Dell" },
  { src: benq, name: "BenQ" },
];

const PRIVATE_BRANDS = [
  { src: hp, name: "HP" },
  { src: dell, name: "Dell" },
  { src: lenovo, name: "Lenovo" },
  { src: asus, name: "ASUS" },
  { src: realme, name: "Realme" },
  { src: microtek, name: "Microtek" },
  { src: mi, name: "Xiaomi" },
];

const COPY_BY_TYPE = {
  PUBLIC: {
    heading: "Authorized supply partners",
    description:
      "Genuine OEM hardware backed by official warranty across government tenders.",
  },
  PRIVATE: {
    heading: "OEM brands we carry",
    description:
      "Enterprise computing, display, imaging, and power backup systems.",
  },
  DEFAULT: {
    heading: "Authorized OEM ecosystem",
    description:
      "Direct partnerships with leading computing, display, and power brands.",
  },
};

export default function BrandTrustStrip({ clientType }) {
  const brands = clientType === "PUBLIC" ? PUBLIC_BRANDS : PRIVATE_BRANDS;
  const copy = COPY_BY_TYPE[clientType] || COPY_BY_TYPE.DEFAULT;

  return (
    <section
      id="brands"
      className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12"
    >
      <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
            Partners
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {copy.heading}
          </h2>
        </div>
        <p className="max-w-sm text-sm text-slate-600 dark:text-slate-400 sm:text-right">
          {copy.description}
        </p>
      </div>

      <Motion.div
        className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        {brands.map((brand, index) => (
          <div
            key={`${brand.name}-${index}`}
            className="flex h-20 items-center justify-center rounded-xl bg-white px-5 py-4 shadow-[0_1px_2px_rgba(12,29,44,0.04)] ring-1 ring-slate-900/10 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-white/95 dark:ring-white/10"
          >
            <img
              src={brand.src}
              alt={brand.name}
              className="max-h-8 w-auto object-contain opacity-90 transition-opacity hover:opacity-100"
              loading="lazy"
            />
          </div>
        ))}
      </Motion.div>
    </section>
  );
}
