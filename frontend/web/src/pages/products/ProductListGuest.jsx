import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Grid2X2,
  LayoutList,
  PackageCheck,
} from "lucide-react";

import { API_URL } from "../../api/client";
import { Button } from "../../components/ui";
import PageHeader from "../../components/PageHeader";
import EditorialFilterBar from "../../components/EditorialFilterBar";
import ProductPhotoCard from "../../components/ProductPhotoCard";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { getProductPrimaryImage } from "../../utils/productImages";
import stageLaptopPhoto from "../../assets/images/editorial/stage_laptop.jpg";

export default function ProductListGuest() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState("01");
  const navigate = useNavigate();

  const itemsPerPage = 12;

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch(`${API_URL}/public/categories`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (res.ok) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const url = selectedCategory
          ? `${API_URL}/public/products?category=${encodeURIComponent(selectedCategory)}`
          : `${API_URL}/public/products`;
        const res = await fetch(url, { cache: "no-store" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to load products");
        }

        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(
          err.message === "Failed to fetch"
            ? "We could not reach the product catalogue right now."
            : err.message,
        );
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [selectedCategory]);

  const filteredProducts = products
    .filter((product) =>
      [product.name, product.sku, product.category]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === "category") {
        return (a.category || "").localeCompare(b.category || "");
      }
      if (sortBy === "rating") {
        return (b.rating?.average || 0) - (a.rating?.average || 0);
      }
      return (a.name || "").localeCompare(b.name || "");
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const pageTitle = selectedCategory ? `${selectedCategory}` : "Hardware Catalogue";
  const pageDescription = selectedCategory
    ? `Explore ${selectedCategory.toLowerCase()} options, compare specs, and sign in to order or request a quote.`
    : "Select any product tile to inspect specifications, procurement workflow, and OEM support details.";
  const resultLabel = `${filteredProducts.length} ${filteredProducts.length === 1 ? "listing" : "listings"}`;

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const categoryTabs =
    !loadingCategories && categories.length > 0
      ? [
          {
            value: "",
            label: "All",
            count: categories.reduce((sum, item) => sum + item.count, 0),
          },
          ...categories.map((cat) => ({
            value: cat.name,
            label: cat.name,
            count: cat.count,
          })),
        ]
      : [];

  function openDrawer(product, displayIndex) {
    setSelectedProduct(product);
    setSelectedIndex(displayIndex);
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-10 sm:px-8 lg:px-12">
        <div className="shimmer-skeleton h-48 w-full rounded-2xl" />
        <div className="shimmer-skeleton h-16 w-full border-y border-slate-900/10 dark:border-white/10" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-[#0c1d2c]">
              <div className="shimmer-skeleton h-[220px] w-full opacity-50 dark:opacity-25" />
              <div className="space-y-3 p-6">
                <div className="shimmer-skeleton h-3 w-28 opacity-40 dark:opacity-20" />
                <div className="shimmer-skeleton h-6 w-3/4 opacity-40 dark:opacity-20" />
                <div className="shimmer-skeleton h-4 w-full opacity-30 dark:opacity-15" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 text-center">
        <PackageCheck className="h-9 w-9 text-red-500" />
        <h1 className="font-display mt-4 text-2xl font-semibold text-slate-950 dark:text-white">
          Product catalogue unavailable
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          {error} Please try again, or explore services while the connection recovers.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button className="rounded-full" onClick={() => window.location.reload()}>
            Try again
          </Button>
          <Button variant="secondary" className="rounded-full" onClick={() => navigate("/services")}>
            Explore services
          </Button>
        </div>
      </div>
    );
  }

  const drawerSpecs = selectedProduct
    ? [
        { label: "Category", value: selectedProduct.category || "Hardware" },
        { label: "SKU", value: selectedProduct.sku || "On Request" },
        { label: "Procurement", value: "GeM & Direct Order" },
        { label: "Dispatch", value: "Srinagar Division" },
        ...(selectedProduct.rating?.count > 0
          ? [
              {
                label: "Customer Rating",
                value: `${selectedProduct.rating.average.toFixed(1)} / 5 (${selectedProduct.rating.count})`,
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
      <PageHeader
        variant="photo"
        image={stageLaptopPhoto}
        imageAlt="Enterprise laptop on dark slate"
        eyebrow={selectedCategory ? "Filtered Category" : "OEM Supply Catalogue"}
        title={pageTitle}
        description={pageDescription}
        meta={
          <>
            <span>OEM authorized stock</span>
            <span className="text-white/30">·</span>
            <span>GST invoicing</span>
            <span className="text-white/30">·</span>
            <span>Srinagar dispatch</span>
          </>
        }
        rightSlot={
          <div className="flex items-baseline gap-2.5">
            <span className="tabular-nums-mono text-3xl font-semibold text-amber-300 sm:text-4xl">
              {filteredProducts.length}
            </span>
            <span className="text-xs text-slate-300">
              {filteredProducts.length === 1 ? "listing" : "listings"}
            </span>
          </div>
        }
      />

      <EditorialFilterBar
        tabs={categoryTabs}
        activeTab={selectedCategory}
        onTabChange={(value) => {
          setSelectedCategory(value);
          setCurrentPage(1);
        }}
        layoutId="guest-catalogue-underline"
        searchValue={searchTerm}
        onSearchChange={(value) => {
          setSearchTerm(value);
          setCurrentPage(1);
        }}
        searchPlaceholder="Search model, category, or SKU"
        sortValue={sortBy}
        onSortChange={setSortBy}
        sortOptions={[
          { value: "name", label: "Name A–Z" },
          { value: "category", label: "Category" },
          { value: "rating", label: "Top rated" },
        ]}
        countLabel={resultLabel}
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
              onClick={() => setViewMode("index")}
              aria-label="Index view"
              className={`p-1.5 transition-colors ${
                viewMode === "index"
                  ? "text-amber-700 dark:text-amber-400"
                  : "text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutList className="h-4 w-4" />
            </button>
          </>
        }
      />

      {paginatedProducts.length > 0 ? (
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedProducts.map((product, index) => {
              const displayIndex = String(
                (currentPage - 1) * itemsPerPage + index + 1,
              ).padStart(2, "0");

              return (
                <ProductPhotoCard
                  key={product._id}
                  indexLabel={displayIndex}
                  kicker={product.category || "Hardware"}
                  title={product.name}
                  description={
                    product.description ||
                    (product.sku
                      ? `OEM supply SKU ${product.sku}. Sign in for pricing, ordering, or GeM enquiry.`
                      : "Sign in to unlock live pricing, direct ordering, or GeM quotation workflows.")
                  }
                  image={getProductPrimaryImage(product)}
                  imageAlt={product.name}
                  imageMode="studio"
                  animationDelay={index * 0.04}
                  onClick={() => openDrawer(product, displayIndex)}
                  onOpenFull={() => navigate(`/products-guest/${product._id}`)}
                  footerMeta={
                    <span className="tabular-nums-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {product.sku ? product.sku : "OEM specification"}
                    </span>
                  }
                  footerAction={
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 transition-colors group-hover:text-amber-800 dark:text-amber-300 dark:group-hover:text-amber-200">
                      Quick spec
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white text-slate-950 shadow-[0_12px_36px_-22px_rgba(12,29,44,0.12)] dark:divide-white/10 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
            {paginatedProducts.map((product, index) => {
              const displayIndex = String(
                (currentPage - 1) * itemsPerPage + index + 1,
              ).padStart(2, "0");

              return (
                <article
                  key={product._id}
                  onClick={() => openDrawer(product, displayIndex)}
                  className="group grid cursor-pointer grid-cols-[44px_76px_minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 transition-colors hover:bg-[#f4f6f8] dark:hover:bg-[#12273a] sm:grid-cols-[48px_92px_minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto] sm:px-6"
                >
                  <span className="tabular-nums-mono text-xs text-amber-700 dark:text-amber-400/90">
                    {displayIndex}
                  </span>

                  <div className="flex aspect-[4/3] items-center justify-center rounded-lg bg-[#f2f5f8] p-1.5">
                    <img
                      src={getProductPrimaryImage(product)}
                      alt={product.name}
                      className="max-h-full max-w-full object-contain mix-blend-multiply"
                      loading="lazy"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-display truncate text-base font-semibold text-slate-950 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                      {product.category || "Hardware"}
                      {product.sku ? ` · ${product.sku}` : ""}
                    </p>
                  </div>

                  <span className="hidden truncate font-mono text-xs text-amber-700 dark:text-amber-300 sm:block">
                    {product.category || "Hardware"}
                  </span>

                  <span className="hidden truncate tabular-nums-mono text-xs text-slate-500 dark:text-slate-400 sm:block">
                    {product.sku || "—"}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/products-guest/${product._id}`);
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/15 text-slate-700 transition-colors group-hover:border-amber-500 group-hover:bg-amber-500 group-hover:text-slate-950 dark:border-white/20 dark:text-slate-200 dark:group-hover:border-amber-400 dark:group-hover:bg-amber-400"
                    aria-label={`Open ${product.name}`}
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </article>
              );
            })}
          </div>
        )
      ) : (
        <div className="rounded-2xl border border-slate-900/10 bg-white py-20 text-center text-slate-950 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
          <h2 className="font-display text-2xl font-semibold">
            {products.length === 0
              ? "Catalogue is waiting for database connection"
              : "No matching products"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
            {products.length === 0
              ? "Once MongoDB is configured with your product inventory, live hardware listings will appear here."
              : "Try another search term or clear the selected category."}
          </p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-900/10 pt-6 dark:border-white/10">
          <Button
            variant="secondary"
            className="rounded-full"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((page) => page - 1)}
            size="sm"
          >
            Prev
          </Button>

          <span className="tabular-nums-mono text-xs text-slate-600 dark:text-slate-300">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            variant="secondary"
            className="rounded-full"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((page) => page + 1)}
            size="sm"
          >
            Next
          </Button>
        </div>
      )}

      <ProductSpecDrawer
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        image={selectedProduct ? getProductPrimaryImage(selectedProduct) : ""}
        imageAlt={selectedProduct?.name}
        imageMode="studio"
        indexLabel={selectedIndex}
        kicker={selectedProduct?.category || "Hardware"}
        title={selectedProduct?.name || ""}
        description={
          selectedProduct?.description ||
          "Authorized OEM hardware backed by Srinagar warranty and institutional GeM procurement support."
        }
        specs={drawerSpecs}
        primaryAction={{
          label: "Open full details",
          onClick: () => {
            navigate(`/products-guest/${selectedProduct._id}`);
            setSelectedProduct(null);
          },
        }}
        secondaryAction={{
          label: "Request quote",
          onClick: () => {
            setSelectedProduct(null);
            navigate("/login");
          },
        }}
      />
    </div>
  );
}
