import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Grid2X2, LayoutList, Package } from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import { getCategories } from "../../api/products";
import LayoutContainer from "../../components/LayoutContainer";
import PageHeader from "../../components/PageHeader";
import EditorialFilterBar from "../../components/EditorialFilterBar";
import ProductPhotoCard from "../../components/ProductPhotoCard";
import { Button } from "../../components/ui";
import { getCategoryFallbackImage } from "../../utils/productImages";
import stageWorkstationPhoto from "../../assets/images/editorial/stage_workstation.jpg";

export default function CategoryList() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState("grid");

  const isGovt = user?.clientType === "PUBLIC";
  const totalProducts = categories.reduce((sum, category) => sum + (category.count || 0), 0);

  useEffect(() => {
    async function loadCategories() {
      try {
        const data = await getCategories();
        setCategories(data);
      } catch (err) {
        setError(err.message || "Failed to load categories");
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  if (loading) {
    return (
      <LayoutContainer>
        <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-10 sm:px-8 lg:px-12">
          <div className="shimmer-skeleton h-48 w-full rounded-2xl" />
          <div className="shimmer-skeleton h-14 w-full border-y border-slate-900/10 dark:border-white/10" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, idx) => (
              <div key={idx} className="shimmer-skeleton min-h-[320px] rounded-2xl opacity-30" />
            ))}
          </div>
        </div>
      </LayoutContainer>
    );
  }

  if (error) {
    return (
      <LayoutContainer>
        <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 text-center">
          <Package className="h-9 w-9 text-red-500" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-slate-950 dark:text-white">
            Unable to load categories
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <Button className="mt-6 rounded-full" onClick={() => window.location.reload()}>
            Try again
          </Button>
        </div>
      </LayoutContainer>
    );
  }

  return (
    <LayoutContainer>
      <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <PageHeader
          variant="photo"
          image={stageWorkstationPhoto}
          imageAlt="Enterprise workstation desk setup"
          backTo="/"
          backLabel="Back to dashboard"
          eyebrow={isGovt ? "Government catalogue" : "Private catalogue"}
          title="Browse by category"
          description={
            isGovt
              ? "Filtered for institutional procurement. Open a category to review specs and initiate an enquiry."
              : "Filtered for ready ordering. Open a category to compare specs, add to cart, and check out."
          }
          actions={
            <Link
              to="/products/all"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-5 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
            >
              View all products
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
          rightSlot={
            <div className="flex items-baseline gap-8">
              <div>
                <div className="tabular-nums-mono text-3xl font-semibold text-amber-300">
                  {categories.length}
                </div>
                <div className="text-xs text-slate-300">Categories</div>
              </div>
              <div>
                <div className="tabular-nums-mono text-3xl font-semibold text-white">
                  {totalProducts}
                </div>
                <div className="text-xs text-slate-300">Products</div>
              </div>
            </div>
          }
        />

        <EditorialFilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search supply categories"
          countLabel={`${filteredCategories.length} ${filteredCategories.length === 1 ? "category" : "categories"}`}
          rightActions={
            <>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                aria-label="Gallery view"
                className={`p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Grid2X2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("compact")}
                aria-label="Index view"
                className={`p-1.5 transition-colors ${
                  viewMode === "compact"
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
            </>
          }
        />

        {filteredCategories.length === 0 ? (
          <div className="rounded-2xl border border-slate-900/10 bg-white py-20 text-center text-slate-950 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
            <h3 className="font-display text-2xl font-semibold">
              {searchTerm ? "No matching categories" : "No categories available"}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {searchTerm
                ? `No categories match "${searchTerm}".`
                : "Categories will appear here when products are available."}
            </p>
            {searchTerm && (
              <Button variant="secondary" className="mt-5 rounded-full" onClick={() => setSearchTerm("")}>
                Clear search
              </Button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCategories.map((category, index) => {
              const displayIndex = String(index + 1).padStart(2, "0");
              const target = `/products/category/${encodeURIComponent(category.name)}`;
              const imageSrc = category.image || getCategoryFallbackImage(category.name) || stageWorkstationPhoto;

              return (
                <ProductPhotoCard
                  key={category.name}
                  indexLabel={displayIndex}
                  kicker={`${category.count} ${category.count === 1 ? "listing" : "listings"}`}
                  title={category.name}
                  description={`Browse verified ${category.name.toLowerCase()} hardware with OEM warranty and local Srinagar support.`}
                  image={imageSrc}
                  imageAlt={category.name}
                  imageMode="editorial"
                  aspectClass="min-h-[320px] lg:min-h-[360px]"
                  animationDelay={index * 0.05}
                  onClick={() => navigate(target)}
                  onOpenFull={() => navigate(target)}
                />
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white text-slate-950 shadow-[0_12px_36px_-22px_rgba(12,29,44,0.12)] dark:divide-white/10 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
            {filteredCategories.map((category, index) => (
              <Link
                key={category.name}
                to={`/products/category/${encodeURIComponent(category.name)}`}
                className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-[#f4f6f8] dark:hover:bg-[#12273a]"
              >
                <div className="flex min-w-0 items-center gap-5">
                  <span className="tabular-nums-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display truncate text-base font-semibold text-slate-950 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                    {category.name}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="tabular-nums-mono text-xs text-slate-500 dark:text-slate-400">
                    {category.count} {category.count === 1 ? "item" : "items"}
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/15 text-slate-700 transition-colors group-hover:border-amber-500 group-hover:bg-amber-500 group-hover:text-slate-950 dark:border-white/20 dark:text-slate-200 dark:group-hover:border-amber-400 dark:group-hover:bg-amber-400">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </LayoutContainer>
  );
}
