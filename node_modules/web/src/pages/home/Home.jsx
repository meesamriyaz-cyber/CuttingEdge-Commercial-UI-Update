import { useEffect, useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  Gauge,
  LifeBuoy,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import AndroidAppSection from "../../components/AndroidAppSection";
import BrandTrustStrip from "../../components/BrandTrustStrip";
import LayoutContainer from "../../components/LayoutContainer";
import ProductRecommendations from "../../components/ProductRecommendations";
import HardwarePhotoStage from "../../components/spatial/HardwarePhotoStage";
import ServiceSplitCurtain from "../../components/spatial/ServiceSplitCurtain";
import { fadeInVariants, containerVariants } from "../../utils/animations";
import { getPublicCategories, getPublicProducts } from "../../api/products";

import gemLogo from "../../assets/images/gem_logo.webp";
import genuineProducts from "../../assets/images/genuine.png";
import hpImage from "../../assets/images/hp.jpg";
import dellLogo from "../../assets/images/dell.png";
import lenovoLogo from "../../assets/images/lenovo.png";
import asusLogo from "../../assets/images/asus.png";
import hpPrinterImage from "../../assets/images/hp-2606.jpg";
import microtekLogo from "../../assets/images/microtek.png";
import benqLogo from "../../assets/images/benq.png";
import promarkLogo from "../../assets/images/promark.png";
import tvseLogo from "../../assets/images/TVSe.png";
import teachmintLogo from "../../assets/images/teachmint-x.webp";
import ocimumLogo from "../../assets/images/ocimum.png";
import daikinImage from "../../assets/images/Diakins-main.webp";
import kashmirHeroPhoto from "../../assets/images/editorial/kashmir_tech_hero.jpg";

const GUEST_SEO = {
  title: "Cutting Edge Enterprises | Enterprise IT, GeM Procurement & AMC in Kashmir",
  description:
    "Quality products, GeM-authorized government procurement, structured networking, and SLA-backed AMC support across Srinagar and Kashmir Division.",
};

const CATALOGUE_GROUPS = [
  { id: "computing", label: "Computing" },
  { id: "display", label: "Print & Display" },
  { id: "power", label: "Power & Network" },
  { id: "workspace", label: "Workspace" },
];

const PRODUCT_PREVIEWS = [
  {
    group: "computing",
    title: "HP and Lenovo Desktops",
    category: "Computers",
    description: "Desktop, tower, and all-in-one systems from leading OEM brands.",
    image: hpImage,
    brandLogos: [
      { src: hpImage, alt: "HP" },
      { src: dellLogo, alt: "Dell" },
      { src: lenovoLogo, alt: "Lenovo" },
      { src: asusLogo, alt: "Asus" },
    ],
    preferredProducts: ["Lenovo LOQ", "All in One PC", "HP"],
    productImageLimit: 2,
    meta: "Multi-brand supply",
  },
  {
    group: "computing",
    title: "Business Laptops",
    category: "Laptop",
    description: "HP Pavilion, OmniBook, and fleet-ready commercial notebooks.",
    image: lenovoLogo,
    brandLogos: [
      { src: hpImage, alt: "HP" },
      { src: dellLogo, alt: "Dell" },
      { src: lenovoLogo, alt: "Lenovo" },
      { src: asusLogo, alt: "Asus" },
    ],
    preferredProducts: ["HP Pavilion", "HP OmniBook"],
    productImageLimit: 2,
    meta: "Laptop supply",
  },
  {
    group: "computing",
    title: "Dell Storage & Backup",
    category: "Storage",
    description: "Enterprise storage devices, backup media, and data protection.",
    image: dellLogo,
    leadBrand: "Dell",
    meta: "Storage",
  },
  {
    group: "display",
    title: "HP Printers & Scanners",
    category: "Printers",
    description: "Laser MFPs, duplex printing, and institutional document handling.",
    image: hpPrinterImage,
    leadBrand: "HP",
    preferredProducts: ["HP Laserjet", "LaserJet"],
    productImageLimit: 1,
    meta: "Print fleet",
  },
  {
    group: "display",
    title: "Interactive Flat Panels",
    category: "Interactive Panel",
    description: "BenQ, Teachmint, and Promark boards for classrooms and boardrooms.",
    brandLogos: [
      { src: benqLogo, alt: "BenQ" },
      { src: teachmintLogo, alt: "Teachmint" },
      { src: promarkLogo, alt: "Promark" },
      { src: ocimumLogo, alt: "Ocimum" },
    ],
    leadBrand: "BenQ, Teachmint, Promark",
    preferredProducts: ["BenQ", "Teachmint", "PROMARK", "Ocimum"],
    productImageLimit: 2,
    meta: "Display systems",
  },
  {
    group: "display",
    title: "Microsoft Licensing",
    category: "Software",
    description: "Genuine Office, Windows, and institutional productivity licensing.",
    brandMark: "microsoft",
    leadBrand: "Microsoft",
    meta: "Software",
  },
  {
    group: "power",
    title: "Microtek Online UPS",
    category: "UPS and Power Solutions",
    description: "Online sine-wave UPS systems, batteries, and surge protection.",
    image: microtekLogo,
    leadBrand: "Microtek",
    meta: "Power backup",
  },
  {
    group: "power",
    title: "Promark Networking",
    category: "Networking equipment",
    description: "Managed switches, routers, fiber cabling, and rack essentials.",
    image: promarkLogo,
    leadBrand: "Promark",
    meta: "Network gear",
  },
  {
    group: "power",
    title: "TVS-E Peripherals",
    category: "IT Accessories",
    description: "Keyboards, peripherals, cabling, accessories, and everyday essentials.",
    image: tvseLogo,
    leadBrand: "TVS-E",
    meta: "Accessories",
  },
  {
    group: "workspace",
    title: "Daikin Air Conditioning",
    category: "Electronic Appliances",
    description: "Hot and cold inverter split ACs for offices and campuses.",
    image: daikinImage,
    leadBrand: "Daikin",
    preferredProducts: ["Daikin"],
    productImageLimit: 1,
    meta: "Climate control",
  },
  {
    group: "workspace",
    title: "Office Furniture",
    category: "Furniture",
    description: "Promark ergonomic seating and Woodsquare executive furniture.",
    image: promarkLogo,
    leadBrand: "Promark, Woodsquare",
    preferredProducts: ["Promark", "Executive", "Table", "Sofa"],
    productImageLimit: 2,
    meta: "Furniture",
  },
  {
    group: "workspace",
    title: "Institutional Stationery",
    category: "Stationary",
    description: "Kangaro, Doms, and Parker files, markers, and everyday supplies.",
    image: genuineProducts,
    leadBrand: "Kangaro, Doms, Parker",
    preferredProducts: ["Kangaro", "Doms", "Parker", "Display File"],
    productImageLimit: 3,
    meta: "Stationery",
  },
];

const WORKFLOW_TRACKS = {
  private: {
    id: "private",
    label: "Private & Enterprise",
    eyebrow: "Direct Ecommerce Flow",
    headline: "Order genuine products with instant GST billing.",
    description:
      "Designed for private offices, contractors, clinics, and individuals who want transparent pricing, direct checkout, and tracked fulfillment.",
    cta: "Start ordering",
    to: "/login",
    steps: [
      { index: "01", title: "Browse Catalogue", text: "Compare OEM specs, stock status, and configurations." },
      { index: "02", title: "Sign In & Shortlist", text: "Save favorites and build your product cart." },
      { index: "03", title: "Checkout & GST Invoice", text: "Place your order with itemized tax documentation." },
      { index: "04", title: "Dispatch & AMC Care", text: "Local delivery plus optional installation and support." },
    ],
  },
  govt: {
    id: "govt",
    label: "Government / GeM",
    eyebrow: "Institutional Procurement",
    headline: "Compliant tender quotes and GeM-ready documentation.",
    description:
      "Built for public departments, universities, hospitals, and banks needing formal enquiries, BOQ pricing, and verification-gated workflows.",
    cta: "Request quotation",
    to: "/login",
    steps: [
      { index: "01", title: "Select Line Items", text: "Pick eligible categories and review institutional specs." },
      { index: "02", title: "Submit Enquiry", text: "Share department scope, quantities, and site location." },
      { index: "03", title: "Receive Formal Quote", text: "Itemized commercial proposal with warranty & delivery SLA." },
      { index: "04", title: "Supply & Commissioning", text: "On-site installation, asset handover, and ongoing AMC." },
    ],
  },
};

const CATEGORY_KEY_ALIASES = {
  computer: "computers",
  laptop: "laptops",
  printer: "printers",
  stationary: "stationery",
  "interactive panel": "interactive panels",
  "network equipment": "networking equipment",
  "networking equipments": "networking equipment",
  "it accessory": "it accessories",
  "electronic appliance": "electronic appliances",
  ups: "ups and power solutions",
  "power solution": "ups and power solutions",
  "power solutions": "ups and power solutions",
  "ups power backup": "ups and power solutions",
};

function normalizeCategoryName(value) {
  return (value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function getCategoryKey(value) {
  const normalized = normalizeCategoryName(value);
  return CATEGORY_KEY_ALIASES[normalized] || normalized;
}

function getProductImage(product) {
  return product?.images?.find((image) => image?.url)?.url || "";
}

function pickCategoryProductImages(products, categoryName, preferredProducts = [], limit = 1) {
  if (!Array.isArray(products) || products.length === 0) return [];
  const categoryKey = getCategoryKey(categoryName);
  const categoryProducts = products.filter(
    (product) => getCategoryKey(product.category) === categoryKey && getProductImage(product),
  );
  if (categoryProducts.length === 0) return [];

  const preferredTerms = preferredProducts.map((term) => term.toLowerCase());
  const sortedProducts = [...categoryProducts].sort((a, b) => {
    const aName = (a.name || "").toLowerCase();
    const bName = (b.name || "").toLowerCase();
    const aScore = preferredTerms.findIndex((term) => aName.includes(term));
    const bScore = preferredTerms.findIndex((term) => bName.includes(term));
    return (aScore === -1 ? Number.MAX_SAFE_INTEGER : aScore) -
      (bScore === -1 ? Number.MAX_SAFE_INTEGER : bScore);
  });

  const seen = new Set();
  return sortedProducts
    .map((product) => ({ src: getProductImage(product), alt: product.name || categoryName }))
    .filter((img) => {
      if (!img.src || seen.has(img.src)) return false;
      seen.add(img.src);
      return true;
    })
    .slice(0, limit);
}

function enrichPreview(preview, backendByKey, products) {
  const backendCategory = backendByKey.get(getCategoryKey(preview.category));
  const categoryName = backendCategory?.name || preview.category;
  const productImages = pickCategoryProductImages(
    products,
    categoryName,
    preview.preferredProducts,
    preview.productImageLimit || 1,
  );
  return {
    ...preview,
    category: categoryName,
    count: backendCategory?.count,
    productImages: productImages.length > 0 ? productImages : preview.productImages,
  };
}

function formatDashboardDate(value) {
  if (!value) return "Not recorded yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not recorded yet";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getDashboardContent(user) {
  const firstName = user?.name?.trim()?.split(" ")[0] || "there";

  if (user?.clientType === "PUBLIC") {
    const isVerified = user.govtValidationStatus === "VERIFIED";
    return {
      badge: "Government Procurement",
      heading: `Welcome back, ${firstName}`,
      description:
        "Manage catalogue browsing, procurement enquiries, quotations, and service requests from one workspace.",
      title: "Government Dashboard | Cutting Edge Enterprises",
      descriptionMeta:
        "Government customer dashboard for procurement browsing, enquiries, quotations, and service coordination.",
      primaryActions: [
        { label: "Browse categories", to: "/products" },
        { label: "My enquiries", to: "/enquiries", secondary: true },
      ],
      accountInfo: [
        { label: "Account type", value: "Government customer" },
        { label: "Verification", value: isVerified ? "Verified" : "Pending review" },
        { label: "Last login", value: formatDashboardDate(user.lastLogin) },
      ],
      heroHighlights: [
        {
          title: "Procurement ready",
          text: isVerified ? "Verified account access" : "Verification pending",
          to: "/enquiries",
          icon: BadgeCheck,
        },
        {
          title: "Catalogue to quote",
          text: "Enquiries, quotes, and follow-up",
          to: "/quotes",
          icon: ReceiptText,
        },
        {
          title: "Service desk",
          text: "AMC, repairs, and installation",
          to: "/services",
          icon: LifeBuoy,
        },
      ],
      notice: isVerified
        ? null
        : "Verification is still pending. You can browse the catalogue now, and procurement actions will unlock after approval.",
    };
  }

  return {
    badge: "Private Account",
    heading: `Welcome back, ${firstName}`,
    description:
      "Continue shopping, review orders, and manage service requests from one workspace.",
    title: "Customer Dashboard | Cutting Edge Enterprises",
    descriptionMeta:
      "Private customer dashboard for product browsing, cart, orders, wishlist, and service support.",
    primaryActions: [
      { label: "Browse products", to: "/products" },
      { label: "View cart", to: "/cart", secondary: true },
    ],
    accountInfo: [
      { label: "Account type", value: "Private customer" },
      { label: "Account status", value: "Active" },
      { label: "Last login", value: formatDashboardDate(user.lastLogin) },
    ],
    heroHighlights: [
      {
        title: "Shop faster",
        text: "Browse categories and products",
        to: "/products",
        icon: Boxes,
      },
      {
        title: "Order control",
        text: "Cart, checkout, and invoices",
        to: "/orders",
        icon: Gauge,
      },
      {
        title: "Support hub",
        text: "Services, quotes, and follow-up",
        to: "/services",
        icon: LifeBuoy,
      },
    ],
    notice: null,
  };
}

function DashboardHeroPanel({ dashboard }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c1d2c] via-[#12273a] to-[#0a1926] p-7 text-white shadow-[0_20px_50px_-24px_rgba(12,29,44,0.45)] ring-1 ring-white/10 sm:p-10 lg:p-12">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/12 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-slate-400/10 blur-3xl" />
      <div className="relative z-10 grid gap-10 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-center">
        <div>
          <p className="inline-flex items-center gap-2 font-mono text-xs text-amber-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            {dashboard.badge}
          </p>
          <h1 className="font-display mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {dashboard.heading}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            {dashboard.description}
          </p>

          <div className="mt-8 grid gap-6 border-y border-white/10 py-5 sm:grid-cols-3">
            {dashboard.accountInfo.map((item) => (
              <div key={item.label}>
                <p className="font-mono text-[11px] text-slate-400">{item.label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            {dashboard.primaryActions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className={
                  action.secondary
                    ? "inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-amber-400 hover:text-amber-300"
                    : "inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                }
              >
                {action.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
          </div>

          {dashboard.notice && (
            <div className="mt-6 rounded-xl border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
              {dashboard.notice}
            </div>
          )}
        </div>

        <div className="space-y-3">
          {dashboard.heroHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.to}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition-all hover:border-amber-400/45 hover:bg-white/[0.08]"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-amber-400">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-400">{item.text}</p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-amber-400" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ProductVisual({ product }) {
  if (product.productImages?.length > 0) {
    if (product.productImages.length === 1) {
      return (
        <img
          src={product.productImages[0].src}
          alt={product.productImages[0].alt}
          className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      );
    }

    return (
      <div className="grid h-full w-full grid-cols-2 gap-3">
        {product.productImages.map((img) => (
          <div
            key={img.src}
            className="flex min-w-0 items-center justify-center overflow-hidden bg-transparent p-2"
          >
            <img
              src={img.src}
              alt={img.alt}
              className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    );
  }

  if (product.brandMark === "microsoft") {
    return (
      <div className="flex items-center gap-3.5">
        <div className="grid h-12 w-12 shrink-0 grid-cols-2 gap-1">
          <span className="bg-[#f25022]" />
          <span className="bg-[#7fba00]" />
          <span className="bg-[#00a4ef]" />
          <span className="bg-[#ffb900]" />
        </div>
        <div>
          <div className="text-xl font-bold text-slate-900">Microsoft</div>
          <div className="text-xs font-medium text-slate-500">Software Licensing</div>
        </div>
      </div>
    );
  }

  if (product.brandLogos) {
    return (
      <div className="grid h-full w-full grid-cols-2 gap-3">
        {product.brandLogos.map((brand) => (
          <div key={brand.alt} className="flex items-center justify-center p-2">
            <img
              src={brand.src}
              alt={brand.alt}
              className="max-h-9 max-w-full object-contain opacity-90"
              loading="lazy"
            />
          </div>
        ))}
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.leadBrand || product.title}
      className="max-h-full max-w-full object-contain transition-transform duration-500 group-hover:scale-105"
      loading="lazy"
    />
  );
}

/**
 * Full-bleed edge-to-edge cinema hero with scroll-linked parallax.
 * Monumental typography anchored cleanly over the Dal Lake twilight photograph.
 */
function CinemaHeroSection() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2]);

  const jumpLinks = [
    { index: "01", label: "Products", href: "#hardware-showcase" },
    { index: "02", label: "Infrastructure", href: "#infrastructure" },
    { index: "03", label: "Catalogue", href: "#catalogue" },
    { index: "04", label: "Procurement", href: "#procurement" },
  ];

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0a1926]"
    >
      {/* Full-bleed parallax background photograph */}
      <Motion.div
        style={{ y: imageY, scale: imageScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={kashmirHeroPhoto}
          alt="Executive IT workspace overlooking Dal Lake and snow-capped Himalayas at twilight with carved walnut Kashmiri khatamband paneling"
          className="h-full w-full object-cover object-center"
        />
      </Motion.div>

      {/* Measured cinematic scrims for razor-sharp contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c1d2c]/90 via-[#0c1d2c]/45 to-[#081521]/28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0c1d2c]/86 via-[#0c1d2c]/32 to-transparent"
      />
      {/* Seamless fade into the dark-mode section below; crisp editorial edge in light mode */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden dark:block dark:absolute dark:inset-x-0 dark:bottom-0 dark:h-20 dark:bg-gradient-to-b dark:from-transparent dark:to-[#0c1d2c]"
      />

      {/* Foreground asymmetric hero content */}
      <Motion.div
        style={{ opacity: copyOpacity }}
        className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-10 pt-32 sm:px-8 sm:pb-12 lg:px-12 lg:pb-14"
      >
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <Motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="font-mono text-xs font-medium tracking-wide text-amber-300 sm:text-sm"
            >
              Srinagar · Kashmir Division · GeM Authorized Partner
            </Motion.p>

            <Motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-balance mt-4 text-[clamp(2.75rem,6vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.035em] text-white"
            >
              Enterprise IT built for the Valley.
            </Motion.h1>

            <Motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.5 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-slate-200/90 sm:text-lg"
            >
              Genuine OEM products, compliant government tenders, structured fiber networking, and responsive AMC maintenance—unified on one platform.
            </Motion.p>

            <Motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24, duration: 0.45 }}
              className="mt-9 flex flex-wrap items-center gap-6"
            >
              <Link
                to="/products-guest"
                className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-950/30 transition-all hover:bg-amber-400 hover:-translate-y-0.5"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 border-b border-white/40 pb-1 text-sm font-semibold text-white transition-colors hover:border-amber-400 hover:text-amber-300"
              >
                Services &amp; AMC
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Motion.div>
          </div>

          {/* Quiet right-hand chapter navigation */}
          <nav
            aria-label="Page sections"
            className="hidden shrink-0 flex-col gap-2 border-l border-white/20 pl-6 lg:flex"
          >
            {jumpLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3 text-xs font-medium text-white/65 transition-colors hover:text-white"
              >
                <span className="tabular-nums-mono text-amber-400/90">
                  {item.index}
                </span>
                <span>{item.label}</span>
              </a>
            ))}
          </nav>
        </div>
      </Motion.div>

      {/* Seamless borderless proof strip floating over the hero photograph */}
      <div className="relative z-10 pb-8 pt-2 sm:pb-10 dark:pb-20 dark:sm:pb-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-y-5 px-5 sm:grid-cols-4 sm:gap-x-8 sm:px-8 lg:px-12">
          {[
            { value: "GeM", label: "Authorized Seller" },
            { value: "15+", label: "OEM Product Brands" },
            { value: "40+", label: "Offices & Institutions" },
            { value: "24h", label: "SLA Maintenance Response" },
          ].map((stat) => (
            <div key={stat.label} className="pr-4 sm:pr-0">
              <div className="tabular-nums-mono text-xl font-semibold text-white sm:text-2xl">
                {stat.value}
              </div>
              <div className="mt-0.5 text-xs text-slate-200/85">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  const [publicCategories, setPublicCategories] = useState([]);
  const [publicProducts, setPublicProducts] = useState([]);
  const [activeGroup, setActiveGroup] = useState("computing");
  const [activeTrack, setActiveTrack] = useState("private");

  useEffect(() => {
    if (user && user.roles?.includes("admin") && !user.clientType) {
      navigate("/admin/dashboard");
    }
  }, [user, navigate]);

  useEffect(() => {
    if (user) return undefined;
    let isMounted = true;

    async function loadPublicCatalogue() {
      try {
        const [categories, products] = await Promise.all([
          getPublicCategories(),
          getPublicProducts(),
        ]);
        if (isMounted) {
          setPublicCategories(Array.isArray(categories) ? categories : []);
          setPublicProducts(Array.isArray(products) ? products : []);
        }
      } catch {
        if (isMounted) {
          setPublicCategories([]);
          setPublicProducts([]);
        }
      }
    }

    loadPublicCatalogue();
    return () => {
      isMounted = false;
    };
  }, [user]);

  const dashboard = user ? getDashboardContent(user) : null;

  const groupedCatalogue = useMemo(() => {
    const backendByKey = new Map();
    publicCategories.forEach((cat) => {
      if (cat?.name) {
        const key = getCategoryKey(cat.name);
        if (!backendByKey.has(key)) backendByKey.set(key, cat);
      }
    });
    return PRODUCT_PREVIEWS.filter((p) => p.group === activeGroup).map((p) =>
      enrichPreview(p, backendByKey, publicProducts),
    );
  }, [activeGroup, publicCategories, publicProducts]);

  const track = WORKFLOW_TRACKS[activeTrack];

  return (
    <LayoutContainer>
      <Motion.div initial="hidden" animate="visible" variants={fadeInVariants}>
        <Helmet>
          <title>{user ? dashboard.title : GUEST_SEO.title}</title>
          <meta
            name="description"
            content={user ? dashboard.descriptionMeta : GUEST_SEO.description}
          />
        </Helmet>

        {user ? (
          <div className="mx-auto max-w-[1440px] space-y-14 px-5 py-10 sm:px-8 lg:px-12">
            <Motion.section variants={containerVariants}>
              <DashboardHeroPanel dashboard={dashboard} />
            </Motion.section>

            <Motion.section variants={containerVariants}>
              <ProductRecommendations
                title={
                  user.clientType === "PUBLIC"
                    ? "Useful procurement picks"
                    : "Popular products to explore"
                }
                description={
                  user.clientType === "PUBLIC"
                    ? "Catalogue items ready to continue into enquiry and quotation workflows."
                    : "Active products ready to complete your next order."
                }
              />
            </Motion.section>
          </div>
        ) : (
          <>
            {/* 1. Full-Bleed Cinema Hero */}
            <CinemaHeroSection />

            {/* 2. Darkroom Photographic Bento Showcase + Quick-Spec Drawer */}
            <HardwarePhotoStage />

            {/* 3. Interactive Dual-Track Full-Bleed Split Curtain */}
            <ServiceSplitCurtain />

            {/* 4. Crisp Chalk Gallery: Tabbed Category Showcase */}
            <section
              id="catalogue"
              className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
            >
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div>
                  <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                    Product Catalogue
                  </p>
                  <h2 className="font-display text-balance mt-2 text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-tight text-slate-950 dark:text-white">
                    Curated supply lines.
                  </h2>
                </div>

                {/* Editorial Underline Tab Strip */}
                <div
                  role="tablist"
                  aria-label="Product categories"
                  className="flex flex-wrap items-center gap-6 border-b border-slate-900/12 dark:border-white/12 sm:gap-7"
                >
                  {CATALOGUE_GROUPS.map((tab) => {
                    const isActive = activeGroup === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={isActive}
                        type="button"
                        onClick={() => setActiveGroup(tab.id)}
                        className={`relative whitespace-nowrap pb-3 text-sm transition-colors ${
                          isActive
                            ? "font-semibold text-slate-950 dark:text-white"
                            : "font-medium text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <span>{tab.label}</span>
                        {isActive && (
                          <Motion.span
                            layoutId="catalogue-tab-underline"
                            className="absolute inset-x-0 -bottom-px h-[2px] bg-amber-600 dark:bg-amber-400"
                            transition={{ type: "spring", stiffness: 420, damping: 36 }}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <Motion.div
                  key={activeGroup}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3"
                >
                  {groupedCatalogue.map((product, index) => (
                    <Link
                      key={product.title}
                      to="/products-guest"
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white text-slate-950 shadow-[0_12px_36px_-22px_rgba(12,29,44,0.12)] transition-colors duration-300 hover:border-amber-500/45 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white dark:shadow-[0_18px_48px_-28px_rgba(2,6,23,0.75)] dark:hover:border-amber-400/35"
                    >
                      {/* Top-right circular affordance */}
                      <div className="pointer-events-none absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/15 bg-white/85 text-slate-800 backdrop-blur-md transition-all duration-300 group-hover:border-amber-500 group-hover:bg-amber-500 group-hover:text-slate-950 dark:border-white/25 dark:bg-[#07131e]/65 dark:text-white dark:group-hover:border-amber-400 dark:group-hover:bg-amber-400">
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </div>

                      {/* Studio plate melted seamlessly into white (light) or #0c1d2c (dark) */}
                      <div className="relative h-[220px] w-full shrink-0 overflow-hidden bg-[#f2f5f8]">
                        <div className="flex h-full w-full items-center justify-center p-6 pb-8">
                          <ProductVisual product={product} />
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-white via-white/65 to-transparent dark:from-[#0c1d2c] dark:via-[#0c1d2c]/65 dark:to-transparent"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_52%,rgba(12,29,44,0.08)_100%)] dark:bg-[radial-gradient(circle_at_50%_40%,transparent_48%,rgba(11,28,44,0.28)_100%)]"
                        />
                      </div>

                      <div className="relative z-10 flex flex-1 flex-col justify-end p-6 pt-2">
                        <p className="truncate font-mono text-[11px] font-medium tracking-wide text-amber-700 dark:text-amber-300/95">
                          {String(index + 1).padStart(2, "0")} · {product.meta}
                        </p>

                        <h3 className="font-display mt-2 text-xl font-semibold leading-snug tracking-tight text-slate-950 dark:text-white">
                          {product.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300/90">
                          {product.description}
                        </p>

                        {product.count != null && (
                          <div className="mt-auto pt-4">
                            <span className="tabular-nums-mono text-[11px] text-slate-500 dark:text-slate-400">
                              {product.count} {product.count === 1 ? "listing" : "listings"}
                            </span>
                          </div>
                        )}
                      </div>

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gradient-to-r from-amber-600 to-amber-400 transition-transform duration-500 group-hover:scale-x-100"
                      />
                    </Link>
                  ))}
                </Motion.div>
              </AnimatePresence>

              <div className="mt-10 flex justify-center">
                <Link
                  to="/products-guest"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-900/15 bg-white px-7 py-3 text-sm font-semibold text-slate-950 transition-all hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:border-amber-400 dark:hover:bg-amber-400 dark:hover:text-slate-950"
                >
                  Open full catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </section>

            {/* 5. Interactive Dual-Workflow Procurement Switcher */}
            <section
              id="procurement"
              className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12"
            >
              <div className="relative overflow-hidden rounded-2xl bg-white p-7 text-slate-950 shadow-[0_18px_50px_-28px_rgba(12,29,44,0.14)] ring-1 ring-slate-900/10 transition-colors duration-300 dark:bg-gradient-to-br dark:from-[#0c1d2c] dark:via-[#12273a] dark:to-[#0a1926] dark:text-white dark:shadow-[0_20px_50px_-24px_rgba(12,29,44,0.45)] dark:ring-white/10 sm:p-10 lg:p-14">
                <div className="flex flex-col justify-between gap-6 border-b border-slate-900/10 pb-8 dark:border-white/10 lg:flex-row lg:items-center">
                  <div className="flex items-center gap-4">
                    <img
                      src={gemLogo}
                      alt="GeM Authorized"
                      className="h-10 w-auto rounded-md bg-white px-2.5 py-1 object-contain ring-1 ring-slate-900/10 dark:ring-0"
                    />
                    <div>
                      <p className="font-mono text-xs text-amber-700 dark:text-amber-400">How We Work</p>
                      <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                        Two paths, one platform.
                      </h2>
                    </div>
                  </div>

                  {/* Interactive Track Switcher */}
                  <div
                    role="tablist"
                    aria-label="Customer workflow"
                    className="inline-flex rounded-full bg-[#f4f6f8] p-1 ring-1 ring-slate-900/8 dark:bg-white/10 dark:ring-0"
                  >
                    {Object.values(WORKFLOW_TRACKS).map((item) => {
                      const active = activeTrack === item.id;
                      return (
                        <button
                          key={item.id}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => setActiveTrack(item.id)}
                          className={`relative whitespace-nowrap rounded-full px-5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                            active
                              ? "text-slate-950"
                              : "text-slate-600 hover:text-slate-950 dark:text-white/75 dark:hover:text-white"
                          }`}
                        >
                          {active && (
                            <Motion.span
                              layoutId="workflow-track-pill"
                              className="absolute inset-0 rounded-full bg-amber-400"
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                            />
                          )}
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  <Motion.div
                    key={track.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start"
                  >
                    <div className="lg:col-span-5">
                      <p className="font-mono text-xs text-amber-700 dark:text-amber-400">{track.eyebrow}</p>
                      <h3 className="font-display text-balance mt-3 text-3xl font-semibold leading-tight tracking-tight text-slate-950 dark:text-white sm:text-4xl">
                        {track.headline}
                      </h3>
                      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
                        {track.description}
                      </p>
                      <Link
                        to={track.to}
                        className="mt-8 inline-flex items-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                      >
                        {track.cta}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                      {track.steps.map((step) => (
                        <div
                          key={step.index}
                          className="rounded-2xl border border-slate-900/10 bg-[#f4f6f8] p-6 dark:border-white/10 dark:bg-white/[0.04]"
                        >
                          <span className="tabular-nums-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
                            {step.index}
                          </span>
                          <h4 className="font-display mt-3 text-lg font-semibold text-slate-950 dark:text-white">
                            {step.title}
                          </h4>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                            {step.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </Motion.div>
                </AnimatePresence>
              </div>
            </section>

            {/* 6. Authorized OEM Brand Plinth Strip */}
            <BrandTrustStrip />

            {/* 7. Android App Download & QR */}
            <AndroidAppSection compact />
          </>
        )}
      </Motion.div>
    </LayoutContainer>
  );
}
