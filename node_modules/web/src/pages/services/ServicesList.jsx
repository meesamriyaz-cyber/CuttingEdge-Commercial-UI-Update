import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";

import EditorialFilterBar from "../../components/EditorialFilterBar";
import ProductPhotoCard from "../../components/ProductPhotoCard";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { useAuthStore } from "../../store/authStore";
import { API_URL } from "../../api/client";
import PageHeader from "../../components/PageHeader";
import {
  SERVICE_META_BY_SLUG,
  getServiceContent,
  getServiceImage,
} from "../../data/serviceContent";

import amcHeroPhoto from "../../assets/images/editorial/service_amc.jpg";

const SERVICE_STEPS = [
  { index: "01", title: "Submit Scope", text: "Share your technical requirement, site details, or web project brief." },
  { index: "02", title: "Receive Quote", text: "Itemized project estimate, milestone plan, or annual AMC proposal." },
  { index: "03", title: "Execution & Build", text: "On-site engineering, repair dispatch, or milestone-based web delivery." },
  { index: "04", title: "Handover & Care", text: "Documentation, deployment sign-off, and ongoing support when needed." },
];

const CATEGORIES = ["ALL", "Networking", "Maintenance", "Repairs", "Enterprise", "Development"];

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

  const selectedContent = selectedService ? getServiceContent(selectedService) : null;
  const drawerSpecs = selectedService
    ? [
        selectedContent.drawerSpecs[0],
        {
          label: "Rate Basis",
          value:
            isAuthenticated || selectedService.showRateToGuests
              ? selectedService.rateLabel || "Custom quote"
              : "Sign in to view",
        },
        selectedContent.drawerSpecs[1],
        selectedContent.drawerSpecs[2],
      ]
    : [];

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <PageHeader
        variant="photo"
        image={amcHeroPhoto}
        imageAlt="IT systems engineer checking structured fiber connections in server room"
        eyebrow="IT Services, AMC & Web Development"
        title="Service support without guesswork."
        description="Structured networking, annual maintenance contracts, diagnostics, enterprise IT rollouts, and custom web development—select any scope to inspect deliverables or request a quote."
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
          searchPlaceholder="Search IT services, AMC plans, or web development"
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
                  SERVICE_META_BY_SLUG[service.slug] || service.category || "Managed IT";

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
                        {service.slug === "web-development" ? "View demos & scope →" : "Inspect scope →"}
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
          "Scoped, documented, and delivered by our Srinagar team."
        }
        specs={drawerSpecs}
        primaryAction={
          selectedService
            ? isAuthenticated
              ? {
                  label: selectedContent?.cta?.buttonLabel || "Request service",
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
                label:
                  selectedService.slug === "web-development"
                    ? "View demo gallery"
                    : "Full scope page",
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
