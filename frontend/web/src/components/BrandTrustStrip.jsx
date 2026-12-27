import { motion as Motion } from "framer-motion";

const BRAND_MARKS = {
  HP: (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-full border-[1.75px] border-current font-display text-sm font-bold italic tracking-tighter">
        hp
      </span>
    </span>
  ),
  Dell: (
    <span className="font-display text-[1.35rem] font-extrabold tracking-[0.06em]">
      DELL
    </span>
  ),
  Lenovo: (
    <span className="font-display text-[1.35rem] font-semibold tracking-[-0.03em]">
      Lenovo
    </span>
  ),
  ASUS: (
    <span className="font-display text-[1.25rem] font-bold tracking-[0.16em]">
      ASUS
    </span>
  ),
  Microtek: (
    <span className="inline-flex flex-col items-center leading-none">
      <span className="font-display text-[1.05rem] font-bold tracking-[0.12em]">
        MICROTEK
      </span>
      <span className="mt-1 font-mono text-[8px] tracking-[0.2em] opacity-60">
        TECHNOLOGY WE LIVE
      </span>
    </span>
  ),
  Promark: (
    <span className="font-display text-[1.2rem] font-bold tracking-[0.08em]">
      PROMARK
    </span>
  ),
  Woodsquare: (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className="h-4 w-4 shrink-0 rotate-45 border-[1.75px] border-current"
      />
      <span className="font-display text-[1.1rem] font-semibold tracking-[-0.01em]">
        Woodsquare
      </span>
    </span>
  ),
  Canon: (
    <span className="font-serif text-[1.5rem] font-bold tracking-[0.02em]">
      Canon
    </span>
  ),
  Printronix: (
    <span className="font-display text-[1.05rem] font-bold tracking-[0.14em]">
      PRINTRONIX
    </span>
  ),
  BenQ: (
    <span className="font-display text-[1.35rem] font-bold tracking-[0.04em]">
      BenQ
    </span>
  ),
  Realme: (
    <span className="font-display text-[1.3rem] font-medium tracking-[-0.01em]">
      realme
    </span>
  ),
  Xiaomi: (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg border-[1.75px] border-current font-display text-xs font-bold tracking-tight">
        mi
      </span>
      <span className="font-display text-[1.05rem] font-semibold tracking-tight">
        Xiaomi
      </span>
    </span>
  ),
  Teachmint: (
    <span className="font-display text-[1.15rem] font-semibold tracking-[-0.02em]">
      teachmint
    </span>
  ),
  Ocimum: (
    <span className="font-display text-[1.15rem] font-semibold tracking-[0.08em]">
      OCIMUM
    </span>
  ),
};

const PUBLIC_BRANDS = [
  "HP",
  "Dell",
  "Lenovo",
  "Canon",
  "Printronix",
  "Microtek",
  "Promark",
  "Woodsquare",
  "BenQ",
  "Teachmint",
  "Ocimum",
  "ASUS",
];

const PRIVATE_BRANDS = [
  "HP",
  "Dell",
  "Lenovo",
  "ASUS",
  "Canon",
  "Printronix",
  "Microtek",
  "Promark",
  "Woodsquare",
  "BenQ",
  "Realme",
  "Xiaomi",
];

const COPY_BY_TYPE = {
  PUBLIC: {
    heading: "Authorized supply partners",
    description:
      "Genuine OEM products backed by official warranty across government tenders.",
  },
  PRIVATE: {
    heading: "OEM brands we carry",
    description:
      "Computing, printing, display, power backup, and workspace brands.",
  },
  DEFAULT: {
    heading: "OEM ecosystem",
    description:
      "Direct partnerships across computing, printing, display, power, and workspace brands.",
  },
};

export default function BrandTrustStrip({ clientType }) {
  const brands = clientType === "PUBLIC" ? PUBLIC_BRANDS : PRIVATE_BRANDS;
  const copy = COPY_BY_TYPE[clientType] || COPY_BY_TYPE.DEFAULT;

  return (
    <section
      id="brands"
      className="mx-auto max-w-[1440px] px-5 pb-10 pt-14 sm:px-8 sm:pb-12 sm:pt-16 lg:px-12"
    >
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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
        className="oem-marquee-wrapper relative overflow-hidden py-1 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.4 }}
      >
        <div className="oem-marquee-track">
          {[0, 1].map((loopIndex) => (
            <div
              key={loopIndex}
              aria-hidden={loopIndex === 1}
              className="flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16"
            >
              {brands.map((brand) => (
                <div
                  key={`${loopIndex}-${brand}`}
                  aria-label={loopIndex === 0 ? brand : undefined}
                  title={brand}
                  className="flex h-14 shrink-0 select-none items-center justify-center whitespace-nowrap text-slate-700/85 transition-colors duration-200 hover:text-slate-950 dark:text-slate-300/80 dark:hover:text-white"
                >
                  {BRAND_MARKS[brand] || (
                    <span className="font-display text-lg font-semibold tracking-tight">
                      {brand}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </Motion.div>
    </section>
  );
}
