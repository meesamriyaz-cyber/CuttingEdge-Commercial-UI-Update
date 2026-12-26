import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Check, Loader2, ShoppingCart } from "lucide-react";

import { getProducts } from "../api/products";
import { useAuthStore } from "../store/authStore";
import { useCartStore } from "../store/cartStore";
import ProductPhotoCard from "./ProductPhotoCard";
import ProductSpecDrawer from "./ProductSpecDrawer";
import { getProductPrimaryImage } from "../utils/productImages";

const PRICE_FORMATTER = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function scoreProduct(product) {
  const rating = product.rating?.average || 0;
  const reviews = product.rating?.count || 0;
  const createdAt = product.createdAt ? new Date(product.createdAt).getTime() : 0;
  return rating * 100 + reviews * 8 + createdAt / 100000000000;
}

function shuffleSeed(product) {
  return [...String(product._id || product.name || "")].reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0,
  );
}

function getRecommendedProducts(products, excludeIds, limit) {
  return [...products]
    .filter((product) => product?._id && !excludeIds.has(product._id))
    .sort((a, b) => {
      const scoreDelta = scoreProduct(b) - scoreProduct(a);
      if (scoreDelta !== 0) return scoreDelta;
      return shuffleSeed(a) - shuffleSeed(b);
    })
    .slice(0, limit);
}

export default function ProductRecommendations({
  title = "Popular picks",
  description = "Useful products to keep the workflow moving.",
  relatedCategory = "",
  excludeProductIds = [],
  limit = 3,
  className = "",
}) {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState("");
  const [addedIds, setAddedIds] = useState(new Set());
  const [actionError, setActionError] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState("01");

  const excludeIds = useMemo(
    () => new Set(excludeProductIds.filter(Boolean)),
    [excludeProductIds],
  );

  useEffect(() => {
    let isMounted = true;

    async function loadRecommendations() {
      setLoading(true);
      try {
        const primary = relatedCategory ? await getProducts(relatedCategory) : [];
        const needsFallback = !relatedCategory || primary.length < limit;
        const fallback = needsFallback ? await getProducts() : [];
        if (!isMounted) return;
        const merged = [...primary, ...fallback];
        const unique = Array.from(
          new Map(merged.map((product) => [product._id, product])).values(),
        );
        setProducts(unique);
      } catch {
        if (isMounted) setProducts([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadRecommendations();
    return () => {
      isMounted = false;
    };
  }, [limit, relatedCategory]);

  const recommendedProducts = useMemo(
    () => getRecommendedProducts(products, excludeIds, limit),
    [excludeIds, limit, products],
  );

  async function handleAddToCart(productId) {
    setAddingId(productId);
    setActionError("");
    try {
      await updateQuantity(productId, 1);
      setAddedIds((prev) => new Set([...prev, productId]));
    } catch {
      setActionError("Could not add that item right now.");
    } finally {
      setAddingId("");
    }
  }

  if (!loading && recommendedProducts.length === 0) return null;

  const isGovt = user?.clientType === "PUBLIC";

  const drawerSpecs = selectedProduct
    ? [
        { label: "Category", value: selectedProduct.category || "Products" },
        { label: "SKU", value: selectedProduct.sku || "On Request" },
        {
          label: isGovt ? "Pricing" : "Unit Price",
          value: isGovt
            ? "Quote basis"
            : PRICE_FORMATTER.format(selectedProduct.price || 0),
        },
        { label: "Support", value: "Srinagar Onsite Care" },
      ]
    : [];

  return (
    <section className={`py-4 ${className}`}>
      <div className="mb-8 flex flex-col gap-4 border-b border-slate-900/10 pb-6 dark:border-white/10 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
            Recommended
          </p>
          <h2 className="font-display mt-2 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {description}
          </p>
        </div>

        <Link
          to="/products/all"
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-slate-950 transition-colors hover:text-amber-700 dark:text-white dark:hover:text-amber-400 md:self-auto"
        >
          View all products
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: Math.min(limit, 3) }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white dark:border-white/10 dark:bg-[#0c1d2c]"
              >
                <div className="shimmer-skeleton h-[220px] w-full opacity-50 dark:opacity-25" />
                <div className="space-y-3 p-6">
                  <div className="shimmer-skeleton h-3 w-24 opacity-40 dark:opacity-20" />
                  <div className="shimmer-skeleton h-6 w-3/4 opacity-40 dark:opacity-20" />
                </div>
              </div>
            ))
          : recommendedProducts.map((product, index) => {
              const displayIndex = String(index + 1).padStart(2, "0");
              return (
                <ProductPhotoCard
                  key={product._id}
                  indexLabel={displayIndex}
                  kicker={product.category || "Catalogue item"}
                  title={product.name}
                  description={product.description}
                  image={getProductPrimaryImage(product)}
                  imageAlt={product.name}
                  imageMode="studio"
                  animationDelay={index * 0.05}
                  onClick={() => {
                    setSelectedProduct(product);
                    setSelectedIndex(displayIndex);
                  }}
                  onOpenFull={() => navigate(`/products/${product._id}`)}
                  footerMeta={
                    <span className="tabular-nums-mono text-base font-semibold text-slate-950 dark:text-white">
                      {isGovt
                        ? "Quote basis"
                        : PRICE_FORMATTER.format(product.price || 0)}
                    </span>
                  }
                  footerAction={
                    !isGovt && (
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product._id)}
                        disabled={addingId === product._id}
                        aria-label={`Add ${product.name} to cart`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40"
                      >
                        {addingId === product._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : addedIds.has(product._id) ? (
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

      {actionError && (
        <p className="mt-4 text-sm font-medium text-red-600 dark:text-red-400">
          {actionError}
        </p>
      )}

      <ProductSpecDrawer
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        image={selectedProduct ? getProductPrimaryImage(selectedProduct) : ""}
        imageAlt={selectedProduct?.name}
        imageMode="studio"
        indexLabel={selectedIndex}
        kicker={selectedProduct?.category || "Recommended"}
        title={selectedProduct?.name || ""}
        description={
          selectedProduct?.description ||
          "Authorized OEM products backed by Srinagar warranty and on-site support."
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
                  label: addedIds.has(selectedProduct._id) ? "Added to cart" : "Add to cart",
                  disabled: addingId === selectedProduct._id,
                  onClick: () => handleAddToCart(selectedProduct._id),
                  icon: <ShoppingCart className="h-4 w-4" />,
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
    </section>
  );
}
