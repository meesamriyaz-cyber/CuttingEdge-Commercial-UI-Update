import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Heart, ShoppingCart, Trash2, Loader2 } from "lucide-react";
import { getWishlist, removeFromWishlist } from "../../api/wishlist";
import { useCartStore } from "../../store/cartStore";
import LayoutContainer from "../../components/LayoutContainer";
import PageHeader from "../../components/PageHeader";
import ProductPhotoCard from "../../components/ProductPhotoCard";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { Button } from "../../components/ui";
import { getProductPrimaryImage } from "../../utils/productImages";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function Wishlist() {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingItem, setRemovingItem] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState("01");
  const { updateQuantity, fetchCart } = useCartStore();

  useEffect(() => {
    loadWishlist();
  }, []);

  async function loadWishlist() {
    try {
      const data = await getWishlist();
      setWishlist(data.wishlist || []);
    } catch {
      toast.error("Failed to load wishlist");
    } finally {
      setLoading(false);
    }
  }

  async function handleRemoveFromWishlist(productId, event) {
    event?.stopPropagation();
    setRemovingItem(productId);
    try {
      await removeFromWishlist(productId);
      setWishlist((prev) =>
        prev.filter((item) => (item.product?._id || item.product) !== productId),
      );
      if (selectedProduct?._id === productId) setSelectedProduct(null);
      toast.success("Removed from wishlist");
    } catch {
      toast.error("Failed to remove from wishlist");
    } finally {
      setRemovingItem(null);
    }
  }

  async function handleAddToCart(product) {
    try {
      await updateQuantity(product._id, 1);
      await fetchCart();
      toast.success("Added to cart");
    } catch {
      toast.error("Failed to add to cart");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <Loader2 className="h-8 w-8 animate-spin text-amber-600 dark:text-amber-400" />
      </div>
    );
  }

  const drawerSpecs = selectedProduct
    ? [
        { label: "Category", value: selectedProduct.category || "Saved item" },
        { label: "SKU", value: selectedProduct.sku || "On Request" },
        {
          label: "Unit Price",
          value: currencyFormatter.format(selectedProduct.price || 0),
        },
        { label: "Support", value: "Srinagar Onsite Care" },
      ]
    : [];

  return (
    <LayoutContainer>
      <div className="mx-auto min-h-screen max-w-[1440px] space-y-8 px-5 py-8 sm:px-8 sm:py-10 lg:px-12">
        <PageHeader
          variant="compact"
          eyebrow="Saved hardware"
          title="My Wishlist"
          description="Saved products ready to compare or move directly into your cart."
          rightSlot={
            <div className="flex items-baseline gap-2.5">
              <span className="tabular-nums-mono text-3xl font-semibold text-amber-300">
                {wishlist.length}
              </span>
              <span className="text-xs text-slate-300">
                {wishlist.length === 1 ? "item" : "items"}
              </span>
            </div>
          }
        />

        <div>
          {wishlist.length === 0 ? (
            <div className="rounded-2xl border border-slate-900/10 bg-white py-20 text-center text-slate-950 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
              <Heart className="mx-auto mb-4 h-8 w-8 text-slate-400 dark:text-slate-500" />
              <h2 className="font-display text-2xl font-semibold">
                Your wishlist is empty
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Start saving products you want to revisit later.
              </p>
              <Button to="/products" className="mt-6 rounded-full">
                Browse Products
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {wishlist.map((item, index) => {
                const product = item.product;
                if (!product) return null;
                const displayIndex = String(index + 1).padStart(2, "0");

                return (
                  <ProductPhotoCard
                    key={product._id}
                    indexLabel={displayIndex}
                    kicker={product.category || "Saved item"}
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
                    topRightExtra={
                      <button
                        type="button"
                        onClick={(e) => handleRemoveFromWishlist(product._id, e)}
                        disabled={removingItem === product._id}
                        aria-label="Remove from wishlist"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-900/15 bg-white/85 text-slate-700 backdrop-blur-md transition-colors hover:border-red-500 hover:bg-red-500 hover:text-white disabled:opacity-40 dark:border-white/25 dark:bg-[#07131e]/65 dark:text-slate-200 dark:hover:border-red-400"
                      >
                        {removingItem === product._id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    }
                    footerMeta={
                      <span className="tabular-nums-mono text-base font-semibold text-slate-950 dark:text-white">
                        {currencyFormatter.format(product.price || 0)}
                      </span>
                    }
                    footerAction={
                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                      >
                        <ShoppingCart className="h-3.5 w-3.5" />
                        Add
                      </button>
                    }
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ProductSpecDrawer
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        image={selectedProduct ? getProductPrimaryImage(selectedProduct) : ""}
        imageAlt={selectedProduct?.name}
        imageMode="studio"
        indexLabel={selectedIndex}
        kicker={selectedProduct?.category || "Saved item"}
        title={selectedProduct?.name || ""}
        description={
          selectedProduct?.description ||
          "Authorized OEM hardware backed by Srinagar warranty and on-site support."
        }
        specs={drawerSpecs}
        primaryAction={
          selectedProduct
            ? {
                label: "Add to cart",
                onClick: () => handleAddToCart(selectedProduct),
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
    </LayoutContainer>
  );
}
