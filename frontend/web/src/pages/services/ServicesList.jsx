import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";

import EditorialFilterBar from "../../components/EditorialFilterBar";
import ProductPhotoCard from "../../components/ProductPhotoCard";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { useAuthStore } from "../../store/authStore";
import { API_URL } from "../../api/client";
import PageHeader from "../../components/PageHeader";

import amcHeroPhoto from "../../assets/images/editorial/service_amc.jpg";
import networkingPhoto from "../../assets/images/editorial/stage_networking.jpg";
import workstationPhoto from "../../assets/images/editorial/stage_workstation.jpg";
import printerPhoto from "../../assets/images/editorial/stage_printer.jpg";
import laptopPhoto from "../../assets/images/editorial/stage_laptop.jpg";
import upsPhoto from "../../assets/images/editorial/stage_ups.jpg";

const SERVICE_STEPS = [
  { index: "01", title: "Submit Scope", text: "Share the issue, site location, or installation requirement." },
  { index: "02", title: "Receive Quote", text: "Itemized estimate or annual AMC proposal with SLA terms." },
  { index: "03", title: "On-Site Execution", text: "Certified technician dispatch, installation, or repair." },
  { index: "04", title: "Sign-Off & Care", text: "Handover documentation and ongoing preventive support." },
];

const SERVICE_IMAGES = {
  "office-network-installation": networkingPhoto,
  "amc-maintenance": amcHeroPhoto,
  "repairs-troubleshooting": printerPhoto,
  "enterprise-it-solutions": workstationPhoto,
  "web-development": laptopPhoto,
};

const SERVICE_META = {
  "office-network-installation": "Site survey · Structured setup · Wi-Fi & LAN",
  "amc-maintenance": "Preventive checks · Priority support · SLA reports",
  "repairs-troubleshooting": "Diagnostics · On-site support · Genuine parts",
  "enterprise-it-solutions": "Procurement · Deployment · Managed support",
  "web-development": "Websites · Web apps · Deployment",
};

const CATEGORIES = ["ALL", "Networking", "Maintenance", "Repairs", "Enterprise", "Development"];

function getServiceImage(service) {
  if (service?.slug && SERVICE_IMAGES[service.slug]) {
    return SERVICE_IMAGES[service.slug];
  }
  const cat = (service?.category || "").toLowerCase();
  if (cat.includes("network")) return networkingPhoto;
  if (cat.includes("maint")) return amcHeroPhoto;
  if (cat.includes("repair")) return printerPhoto;
  if (cat.includes("dev")) return laptopPhoto;
  if (cat.includes("power") || cat.includes("ups")) return upsPhoto;
  return workstationPhoto;
}

export default function ServicesList() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [selectedService, setSelectedService] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState("01");
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = !!user;

  useEffect(() => {
    async function loadServices() {
      try {
        const res = await fetch(`${API_URL}/services`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          throw new Error("Unable to load services right now. Please try again.");
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load services");
        setServices(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading services:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadServices();
  }, []);

  const filteredServices = services.filter((s) => {
    const matchesSearch = (s.name || "").toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "ALL" || s.category === category;
    return matchesSearch && matchesCategory;
  });

  const tabs = CATEGORIES.map((cat) => ({
    value: cat,
    label: cat === "ALL" ? "All" : cat,
    count:
      cat === "ALL"
        ? services.length
        : services.filter((s) => s.category === cat).length,
  }));

  const drawerSpecs = selectedService
    ? [
        { label: "Category", value: selectedService.category || "Managed IT" },
        {
          label: "Rate Basis",
          value:
            isAuthenticated || selectedService.showRateToGuests
              ? selectedService.rateLabel || "Custom quote"
              : "Sign in to view",
        },
        { label: "Coverage", value: "Srinagar & Kashmir Division" },
        { label: "Delivery", value: "On-Site & Remote SLA" },
      ]
    : [];

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <PageHeader
        variant="photo"
        image={amcHeroPhoto}
        imageAlt="IT systems engineer checking structured fiber connections in server room"
        eyebrow="Professional Services & AMC"
        title="Service support without guesswork."
        description="Installation, structured fiber, annual maintenance contracts, repairs, and web delivery—select any tile to inspect its scope and SLA."
        rightSlot={
          <div className="flex items-baseline gap-2.5">
            <span className="tabular-nums-mono text-3xl font-semibold text-amber-300 sm:text-4xl">
              {services.length || 0}
            </span>
            <span className="text-xs text-slate-300">Active scopes</span>
          </div>
        }
      />

      {/* Hairline horizontal process cadence */}
      <div className="grid gap-6 border-b border-slate-900/10 pb-8 dark:border-white/10 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICE_STEPS.map((step) => (
          <div key={step.title}>
            <span className="tabular-nums-mono text-xs font-semibold text-amber-700 dark:text-amber-400">
              {step.index}
            </span>
            <h2 className="font-display mt-1 text-sm font-semibold text-slate-950 dark:text-white">
              {step.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {step.text}
            </p>
          </div>
        ))}
      </div>

      <section className="space-y-8">
        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <EditorialFilterBar
          tabs={tabs}
          activeTab={category}
          onTabChange={setCategory}
          layoutId="service-filter-underline"
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search services or AMC plans"
          countLabel={`${filteredServices.length} ${filteredServices.length === 1 ? "service" : "services"}`}
        />

        {/* Darkroom photographic Bento-style service grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {loading
            ? [...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="shimmer-skeleton min-h-[340px] rounded-2xl bg-slate-200/70 dark:bg-[#0c1d2c] dark:opacity-35"
                />
              ))
            : filteredServices.map((service, idx) => {
                const displayIndex = String(idx + 1).padStart(2, "0");
                const canShowRate = isAuthenticated || service.showRateToGuests;
                const metaLine =
                  SERVICE_META[service.slug] || service.category || "Managed IT";

                return (
                  <ProductPhotoCard
                    key={service.slug}
                    indexLabel={displayIndex}
                    kicker={service.category || metaLine}
                    title={service.name}
                    description={service.description}
                    image={getServiceImage(service)}
                    imageAlt={service.name}
                    imageMode="editorial"
                    aspectClass="min-h-[320px] lg:min-h-[360px]"
                    animationDelay={idx * 0.05}
                    onClick={() => {
                      setSelectedService(service);
                      setSelectedIndex(displayIndex);
                    }}
                    onOpenFull={() => navigate(`/services/${service.slug}`)}
                    footerMeta={
                      canShowRate ? (
                        <span className="tabular-nums-mono text-sm font-semibold text-white">
                          {service.rateLabel}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
                          <Lock className="h-3.5 w-3.5 text-amber-400" />
                          Sign in for rate
                        </span>
                      )
                    }
                    footerAction={
                      <span className="text-xs font-semibold text-amber-300 transition-colors group-hover:text-amber-200">
                        Inspect scope →
                      </span>
                    }
                  />
                );
              })}
        </div>

        {!loading && filteredServices.length === 0 && (
          <div className="rounded-2xl border border-slate-900/10 bg-white py-20 text-center text-slate-950 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
            <h3 className="font-display text-2xl font-semibold">
              No services match right now
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
              {services.length === 0
                ? "Services will appear here once connected to your backend inventory."
                : "Try clearing your search or selecting another category."}
            </p>
          </div>
        )}
      </section>

      <ProductSpecDrawer
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        image={selectedService ? getServiceImage(selectedService) : ""}
        imageAlt={selectedService?.name}
        imageMode="editorial"
        indexLabel={selectedIndex}
        kicker={selectedService?.category || "Service Scope"}
        title={selectedService?.name || ""}
        description={
          selectedService?.description ||
          "Scoped, documented, and delivered by certified engineers across Srinagar and Kashmir Division."
        }
        specs={drawerSpecs}
        primaryAction={
          selectedService
            ? isAuthenticated
              ? {
                  label: "Request service",
                  onClick: () => {
                    navigate(`/services/enquiry/${selectedService.slug}`);
                    setSelectedService(null);
                  },
                }
              : {
                  label: "Sign in to request",
                  onClick: () => {
                    setSelectedService(null);
                    navigate("/login");
                  },
                }
            : null
        }
        secondaryAction={
          selectedService
            ? {
                label: "Full scope page",
                onClick: () => {
                  navigate(`/services/${selectedService.slug}`);
                  setSelectedService(null);
                },
              }
            : null
        }
      />
    </div>
  );
}
