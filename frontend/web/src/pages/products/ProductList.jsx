import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowUpRight,
  Check,
  Grid2X2,
  LayoutList,
  Loader2,
  Package,
  ShoppingCart,
} from "lucide-react";

import { useAuthStore } from "../../store/authStore";
import { useCartStore } from "../../store/cartStore";
import { API_URL } from "../../api/client";
import LayoutContainer from "../../components/LayoutContainer";
import PageHeader from "../../components/PageHeader";
import EditorialFilterBar from "../../components/EditorialFilterBar";
import ProductPhotoCard from "../../components/ProductPhotoCard";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { Button } from "../../components/ui";
import { getProductPrimaryImage } from "../../utils/productImages";
import stageLaptopPhoto from "../../assets/images/editorial/stage_laptop.jpg";

const PRICE_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ProductList() {
  const navigate = useNavigate();
  const { accessToken, user } = useAuthStore();
  const { updateQuantity, fetchCart } = useCartStore();
  const isGovt = user?.clientType === "PUBLIC";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("grid");
  const [addingToCart, setAddingToCart] = useState(null);
  const [addedItems, setAddedItems] = useState(new Set());
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState("01");

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch(`${API_URL}/products`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load products");
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [accessToken]);

  const filteredProducts = products
    .filter((product) =>
      [product.name, product.description, product.sku, product.category]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      if (!isGovt && sortBy === "price-low") return (a.price || 0) - (b.price || 0);
      if (!isGovt && sortBy === "price-high") return (b.price || 0) - (a.price || 0);
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

  async function handleAddToCart(productId, productName) {
    if (isGovt) return;

    const product = products.find((item) => item._id === productId);
    if (Number(product?.stock || 0) < 1) {
      toast.error(`${productName} is out of stock`);
      return;
    }

    setAddingToCart(productId);
    try {
      await updateQuantity(productId, 1);
      await fetchCart();
      setAddedItems((prev) => new Set([...prev, productId]));
      toast.success(`${productName} added to cart`);
    } catch (err) {
      toast.error(err.message || "Failed to add item to cart");
    } finally {
      setAddingToCart(null);
    }
  }

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "name", label: "Name A–Z" },
    ...(!isGovt
      ? [
          { value: "price-low", label: "Price: low" },
          { value: "price-high", label: "Price: high" },
        ]
      : []),
  ];

  const drawerSpecs = selectedProduct
    ? [
        { label: "Category", value: selectedProduct.category || "Catalogue" },
        { label: "SKU", value: selectedProduct.sku || "On Request" },
        {
          label: isGovt ? "Pricing" : "Unit Price",
          value: isGovt
            ? "Quote basis"
            : PRICE_FORMATTER.format(selectedProduct.price || 0),
        },
        ...(!isGovt
          ? [
              {
                label: "Availability",
                value:
                  Number(selectedProduct.stock || 0) > 0
                    ? `${selectedProduct.stock} in stock`
                    : "Out of stock",
              },
            ]
          : [{ label: "Workflow", value: "GeM Quotation" }]),
      ]
    : [];

  if (loading) {
    return (
      <LayoutContainer>
        <div className="mx-auto max-w-[1440px] space-y-8 px-5 py-10 sm:px-8 lg:px-12">
          <div className="shimmer-skeleton h-48 w-full rounded-2xl" />
          <div className="shimmer-skeleton h-14 w-full border-y border-slate-900/10 dark:border-white/10" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-[#0c1d2c]">
                <div className="shimmer-skeleton h-[220px] w-full opacity-50 dark:opacity-25" />
                <div className="space-y-3 p-6">
                  <div className="shimmer-skeleton h-3 w-28 opacity-40 dark:opacity-20" />
                  <div className="shimmer-skeleton h-6 w-3/4 opacity-40 dark:opacity-20" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </LayoutContainer>
    );
  }

  if (error) {
    return (
      <LayoutContainer>
        <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-5 text-center">
          <Package className="h-9 w-9 text-red-500" />
          <h2 className="font-display mt-4 text-2xl font-semibold text-slate-950 dark:text-white">
            Unable to load products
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
          image={stageLaptopPhoto}
          imageAlt="Enterprise laptop on dark slate"
          backTo="/products"
          backLabel="Back to categories"
          eyebrow={isGovt ? "Government product catalogue" : "Private product catalogue"}
          title="All visible products"
          description={
            isGovt
              ? "Select any hardware tile to inspect specifications and initiate a formal enquiry."
              : "Select any tile to inspect specifications, add to cart, or open the full product view."
          }
          rightSlot={
            <div className="flex items-baseline gap-2.5">
              <span className="tabular-nums-mono text-3xl font-semibold text-amber-300">
                {filteredProducts.length}
              </span>
              <span className="text-xs text-slate-300">
                {filteredProducts.length === 1 ? "product" : "products"}
              </span>
            </div>
          }
        />

        <EditorialFilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search model, category, or SKU"
          sortValue={sortBy}
          onSortChange={setSortBy}
          sortOptions={sortOptions}
          countLabel={`${filteredProducts.length} ${filteredProducts.length === 1 ? "product" : "products"}`}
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
                onClick={() => setViewMode("list")}
                aria-label="Index view"
                className={`p-1.5 transition-colors ${
                  viewMode === "list"
                    ? "text-amber-700 dark:text-amber-400"
                    : "text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <LayoutList className="h-4 w-4" />
              </button>
            </>
          }
        />

        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-900/10 bg-white py-20 text-center text-slate-950 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
            <h3 className="font-display text-2xl font-semibold">
              {searchTerm ? "No matching products" : "No products available"}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {searchTerm
                ? `No products match "${searchTerm}".`
                : "Products visible to this account will appear here."}
            </p>
            {searchTerm && (
              <Button variant="secondary" className="mt-5 rounded-full" onClick={() => setSearchTerm("")}>
                Clear search
              </Button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => {
              const displayIndex = String(index + 1).padStart(2, "0");
              const inStock = Number(product.stock || 0) > 0;

              return (
                <ProductPhotoCard
                  key={product._id}
                  indexLabel={displayIndex}
                  kicker={product.category || "Catalogue"}
                  title={product.name}
                  description={product.description}
                  image={getProductPrimaryImage(product)}
                  imageAlt={product.name}
                  imageMode="studio"
                  animationDelay={index * 0.04}
                  onClick={() => {
                    setSelectedProduct(product);
                    setSelectedIndex(displayIndex);
                  }}
                  onOpenFull={() => navigate(`/products/${product._id}`)}
                  footerMeta={
                    <div className="flex items-baseline gap-2">
                      <span className="tabular-nums-mono text-base font-semibold text-slate-950 dark:text-white">
                        {isGovt
                          ? "Quote basis"
                          : PRICE_FORMATTER.format(product.price || 0)}
                      </span>
                      {!isGovt && (
                        <span
                          className={`text-[11px] font-medium ${
                            inStock
                              ? "text-emerald-700 dark:text-emerald-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {inStock ? `${product.stock} left` : "Out"}
                        </span>
                      )}
                    </div>
                  }
                  footerAction={
                    !isGovt && (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product._id, product.name)}
                        disabled={addingToCart === product._id || !inStock}
                        aria-label={`Add ${product.name} to cart`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
                      >
                        {addingToCart === product._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : addedItems.has(product._id) ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-3.5 w-3.5" />
                            Add
                          </>
                        )}
                      </button>
                    )
                  }
                />
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-slate-900/10 overflow-hidden rounded-2xl border border-slate-900/10 bg-white text-slate-950 shadow-[0_12px_36px_-22px_rgba(12,29,44,0.12)] dark:divide-white/10 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
            {filteredProducts.map((product, index) => (
              <div
                key={product._id}
                onClick={() => {
                  setSelectedProduct(product);
                  setSelectedIndex(String(index + 1).padStart(2, "0"));
                }}
                className="group grid cursor-pointer items-center gap-4 px-4 py-4 transition-colors hover:bg-[#f4f6f8] dark:hover:bg-[#12273a] md:grid-cols-[44px_92px_minmax(0,1fr)_160px_auto] md:gap-5 md:px-6"
              >
                <span className="hidden tabular-nums-mono text-xs text-amber-700 dark:text-amber-400/90 md:block">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="flex aspect-[4/3] w-24 items-center justify-center rounded-lg bg-[#f2f5f8] p-1.5 md:w-full">
                  <img
                    src={getProductPrimaryImage(product)}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain mix-blend-multiply"
                    loading="lazy"
                  />
                </div>

                <div className="min-w-0">
                  <span className="font-mono text-[11px] text-amber-700 dark:text-amber-300">
                    {product.category || "Catalogue item"}
                  </span>
                  <h3 className="font-display mt-0.5 text-base font-semibold text-slate-950 transition-colors group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                    {product.name}
                  </h3>
                  {product.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">
                      {product.description}
                    </p>
                  )}
                </div>

                <div className="md:text-right">
                  <div className="tabular-nums-mono text-sm font-semibold text-slate-950 dark:text-white">
                    {isGovt
                      ? "Quote basis"
                      : PRICE_FORMATTER.format(product.price || 0)}
                  </div>
                  {!isGovt && (
                    <p
                      className={`mt-0.5 text-[11px] ${
                        Number(product.stock || 0) > 0
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {Number(product.stock || 0) > 0
                        ? `${product.stock} in stock`
                        : "Out of stock"}
                    </p>
                  )}
                </div>

                <div
                  className="flex items-center gap-3 md:justify-end"
                  onClick={(e) => e.stopPropagation()}
                >
                  {!isGovt && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
                      onClick={() => handleAddToCart(product._id, product.name)}
                      disabled={addingToCart === product._id || Number(product.stock || 0) < 1}
                    >
                      {addingToCart === product._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : addedItems.has(product._id) ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Added
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Add
                        </>
                      )}
                    </button>
                  )}
                  <Link
                    to={`/products/${product._id}`}
                    aria-label={`Open ${product.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-900/15 text-slate-700 transition-colors hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/20 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:bg-amber-400"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ProductSpecDrawer
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        image={selectedProduct ? getProductPrimaryImage(selectedProduct) : ""}
        imageAlt={selectedProduct?.name}
        imageMode="studio"
        indexLabel={selectedIndex}
        kicker={selectedProduct?.category || "Catalogue"}
        title={selectedProduct?.name || ""}
        description={
          selectedProduct?.description ||
          "Authorized OEM hardware backed by Srinagar warranty and on-site support."
        }
        specs={drawerSpecs}
        primaryAction={
          selectedProduct
            ? isGovt
              ? {
                  label: "Submit enquiry",
                  onClick: () => {
                    navigate("/enquiry", {
                      state: {
                        productId: selectedProduct._id,
                        productName: selectedProduct.name,
                      },
                    });
                    setSelectedProduct(null);
                  },
                }
              : {
                  label: addedItems.has(selectedProduct._id)
                    ? "Added to cart"
                    : Number(selectedProduct.stock || 0) < 1
                      ? "Out of stock"
                      : "Add to cart",
                  disabled:
                    addingToCart === selectedProduct._id ||
                    Number(selectedProduct.stock || 0) < 1,
                  onClick: () =>
                    handleAddToCart(selectedProduct._id, selectedProduct.name),
                  icon:
                    addingToCart === selectedProduct._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : addedItems.has(selectedProduct._id) ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <ShoppingCart className="h-4 w-4" />
                    ),
                }
            : null
        }
        secondaryAction={
          selectedProduct
            ? {
                label: "Full details",
                onClick: () => {
                  navigate(`/products/${selectedProduct._id}`);
                  setSelectedProduct(null);
                },
              }
            : null
        }
      />
    </LayoutContainer>
  );
}
