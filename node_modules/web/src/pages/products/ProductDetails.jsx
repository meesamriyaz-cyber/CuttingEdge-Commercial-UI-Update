import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Star,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  ShoppingCart,
  Package,
  Minus,
  Plus,
  CheckCircle2,
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import RoleGate from "../../components/RoleGate";
import { API_URL } from "../../api/client";
import { getProductReviews, canReviewProduct } from "../../api/reviews";
import ReviewsList from "../../components/ReviewsList";
import ReviewForm from "../../components/ReviewForm";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { Button } from "../../components/ui";
import { getCategoryFallbackImage, getProductImages } from "../../utils/productImages";
import toast from "react-hot-toast";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { accessToken, user } = useAuthStore();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [canReview, setCanReview] = useState({ canReview: false });
  const [editingReview, setEditingReview] = useState(null);

  const isGovtClient = user?.clientType === "PUBLIC";
  const productImageUrls = product ? getProductImages(product) : [];
  const displayImages = product
    ? productImageUrls.length > 0
      ? productImageUrls
      : [getCategoryFallbackImage(product.category || product.name)]
    : [];
  const hasImages = displayImages.length > 0;
  const currentImage = displayImages[currentImageIndex] || displayImages[0];
  const availableStock = Number(product?.stock || 0);
  const outOfStock = availableStock < 1;

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`${API_URL}/products/${id}`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          cache: "no-store",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load product");
        setProduct(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProduct();
  }, [id, accessToken]);

  useEffect(() => {
    async function loadReviews() {
      try {
        const data = await getProductReviews(id, { limit: 10 });
        setReviews(data.reviews || []);
        setReviewSummary(data.summary || null);
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        setReviewsLoading(false);
      }
    }

    if (id) loadReviews();
  }, [id]);

  useEffect(() => {
    async function checkCanReview() {
      if (!user || isGovtClient) return;
      try {
        const data = await canReviewProduct(id);
        setCanReview(data);
      } catch (err) {
        console.error("Failed to check review eligibility:", err);
      }
    }

    if (id && user) checkCanReview();
  }, [id, user, isGovtClient]);

  const nextImage = () =>
    setCurrentImageIndex((index) =>
      index === displayImages.length - 1 ? 0 : index + 1,
    );

  const prevImage = () =>
    setCurrentImageIndex((index) =>
      index === 0 ? displayImages.length - 1 : index - 1,
    );

  async function handleAddToCart() {
    if (outOfStock) {
      toast.error("This product is out of stock");
      return;
    }

    if (quantity > availableStock) {
      toast.error(`Only ${availableStock} left in stock`);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          productId: product._id,
          quantity,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      toast.success("Added to cart");
      navigate("/cart");
    } catch (err) {
      toast.error(err.message || "Could not add item to cart");
    }
  }

  function handleSubmitEnquiry() {
    navigate("/enquiry", {
      state: { productId: product._id, productName: product.name },
    });
  }

  const handleReviewSuccess = async () => {
    const data = await getProductReviews(id, { limit: 10 });
    setReviews(data.reviews || []);
    setReviewSummary(data.summary || null);
    const canReviewData = await canReviewProduct(id);
    setCanReview(canReviewData);
  };

  const handleEditReview = (review) => {
    setEditingReview(review);
    setShowReviewForm(true);
  };

  const handleDeleteReview = async (_reviewId, isRefresh = false) => {
    if (isRefresh) {
      const data = await getProductReviews(id, { limit: 10 });
      setReviews(data.reviews || []);
      setReviewSummary(data.summary || null);
    }
  };

  const renderStars = (rating) =>
    [...Array(5)].map((_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < rating
            ? "fill-amber-400 text-amber-400"
            : "text-slate-300 dark:text-slate-700"
        }`}
      />
    ));

  if (loading) {
    return (
      <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="shimmer-skeleton aspect-square rounded-2xl bg-slate-200/70 dark:bg-[#0c1d2c] dark:opacity-30 lg:aspect-[5/4]" />
            <div className="space-y-4 rounded-2xl border border-slate-900/10 bg-white p-8 dark:border-white/10 dark:bg-[#0c1d2c]">
              <div className="shimmer-skeleton h-4 w-32 opacity-50 dark:opacity-20" />
              <div className="shimmer-skeleton h-10 w-4/5 opacity-50 dark:opacity-20" />
              <div className="shimmer-skeleton h-28 w-full opacity-40 dark:opacity-15" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-page px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-lg rounded-2xl border border-slate-900/10 bg-white p-10 text-center text-slate-950 dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white">
          <AlertTriangle className="mx-auto h-9 w-9 text-red-500 dark:text-red-400" />
          <h1 className="font-display mt-4 text-2xl font-semibold">
            Error loading product
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{error}</p>
          <Button onClick={() => navigate(-1)} className="mt-6 gap-2 rounded-full">
            <ArrowLeft size={16} />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const specRows = [
    { label: "Category", value: product.category || "Products" },
    { label: "SKU", value: product.sku || "On Request" },
    {
      label: "Workflow",
      value: isGovtClient ? "GeM Quotation" : "Direct Order",
    },
    ...(!isGovtClient
      ? [
          {
            label: "Availability",
            value: outOfStock ? "Out of stock" : `${availableStock} in stock`,
          },
        ]
      : [{ label: "Support", value: "Srinagar Onsite Care" }]),
  ];

  return (
    <div className="min-h-screen overflow-x-clip bg-page px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto max-w-[1440px] min-w-0">
        <button
          onClick={() => navigate(-1)}
          className="mb-8 inline-flex items-center gap-2 rounded-full border border-slate-900/12 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/15 dark:bg-[#0c1d2c] dark:text-white dark:hover:border-amber-400 dark:hover:bg-amber-400"
        >
          <ArrowLeft size={15} />
          Back to catalogue
        </button>

        {/* Studio Gallery + Sticky Spec & Buy Panel */}
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          {/* Left: Studio Gallery */}
          <div className="min-w-0 space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-900/10 bg-[#f2f5f8] dark:border-white/10 sm:aspect-[5/4]">
              {hasImages ? (
                <img
                  key={currentImageIndex}
                  src={currentImage}
                  alt={product.name}
                  className="h-full w-full object-contain p-8 mix-blend-multiply sm:p-12"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-[#f4f6f8] dark:bg-[#0c1d2c]">
                  <Package className="h-24 w-24 text-slate-400 dark:text-slate-600" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-900/8 to-transparent dark:from-[#0c1d2c]/35"
              />

              {hasImages && displayImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-900/15 bg-white/85 text-slate-900 backdrop-blur transition hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/25 dark:bg-[#07131e]/70 dark:text-white dark:hover:border-amber-400 dark:hover:bg-amber-400"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-900/15 bg-white/85 text-slate-900 backdrop-blur transition hover:border-amber-500 hover:bg-amber-500 hover:text-slate-950 dark:border-white/25 dark:bg-[#07131e]/70 dark:text-white dark:hover:border-amber-400 dark:hover:bg-amber-400"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            {hasImages && displayImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {displayImages.map((img, index) => (
                  <button
                    key={img || index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f2f5f8] transition ${
                      index === currentImageIndex
                        ? "ring-2 ring-amber-500 dark:ring-amber-400"
                        : "opacity-65 ring-1 ring-slate-900/10 hover:opacity-100 dark:ring-white/15"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-contain p-2 mix-blend-multiply" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Sticky Spec & Purchase Card */}
          <div className="min-w-0 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white text-slate-950 shadow-[0_18px_50px_-28px_rgba(12,29,44,0.16)] dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white dark:shadow-2xl">
              <div className="p-7 sm:p-8">
                <p className="font-mono text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
                  {product.category || "Products"}
                  {product.sku ? ` · ${product.sku}` : ""}
                </p>

                <h1 className="font-display mt-2.5 text-balance break-words text-3xl font-semibold leading-[1.1] tracking-tight text-slate-950 [overflow-wrap:anywhere] dark:text-white sm:text-4xl">
                  {product.name}
                </h1>

                {product.rating?.count > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {renderStars(Math.round(product.rating.average))}
                    </div>
                    <span className="tabular-nums-mono text-sm font-semibold text-slate-950 dark:text-white">
                      {product.rating.average.toFixed(1)}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      ({product.rating.count} review{product.rating.count !== 1 ? "s" : ""})
                    </span>
                  </div>
                )}

                <p className="mt-4 break-words text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300 sm:text-[15px]">
                  {product.description || "Authorized OEM products backed by Srinagar warranty and on-site support."}
                </p>

                <dl className="mt-7 divide-y divide-slate-900/10 border-y border-slate-900/10 dark:divide-white/10 dark:border-white/10">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                      <dd className="tabular-nums-mono text-right font-medium text-slate-950 dark:text-white">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Private Retail Action */}
                <RoleGate allow={["PRIVATE"]}>
                  {product.segment === "CONSUMER" && (
                    <div className="mt-7 space-y-5">
                      <div className="flex items-end justify-between gap-4">
                        <div>
                          <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                            Price (incl. GST)
                          </p>
                          <div className="font-display tabular-nums-mono mt-1 text-3xl font-semibold text-slate-950 dark:text-white sm:text-4xl">
                            {currencyFormatter.format(product.price || 0)}
                          </div>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-full border border-slate-900/12 bg-[#f4f6f8] p-1 dark:border-white/15 dark:bg-[#081521]">
                          <button
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-sm transition hover:bg-amber-500 hover:text-slate-950 dark:bg-white/10 dark:text-white dark:hover:bg-amber-400"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="tabular-nums-mono min-w-[2rem] text-center text-sm font-semibold text-slate-950 dark:text-white">
                            {quantity}
                          </span>
                          <button
                            onClick={() =>
                              setQuantity(Math.min(availableStock, quantity + 1))
                            }
                            disabled={quantity >= availableStock}
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 shadow-sm transition hover:bg-amber-500 hover:text-slate-950 disabled:opacity-40 dark:bg-white/10 dark:text-white dark:hover:bg-amber-400"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 sm:flex-row">
                        <button
                          onClick={handleAddToCart}
                          disabled={outOfStock}
                          className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-40"
                        >
                          <ShoppingCart size={16} />
                          {outOfStock ? "Out of Stock" : "Add to Cart"}
                        </button>
                        <button
                          onClick={() => setShowDetailsDrawer(true)}
                          className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-900/15 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-amber-500/60 dark:border-white/20 dark:text-white dark:hover:border-white/50"
                        >
                          Quick spec sheet
                        </button>
                      </div>
                    </div>
                  )}
                </RoleGate>

                {/* Govt Procurement Action */}
                <RoleGate allow={["PUBLIC"]}>
                  {product.segment === "COMMERCIAL" && (
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <button
                        onClick={handleSubmitEnquiry}
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                      >
                        Submit Enquiry
                      </button>
                      <button
                        onClick={() => setShowDetailsDrawer(true)}
                        className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-900/15 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-amber-500/60 dark:border-white/20 dark:text-white dark:hover:border-white/50"
                      >
                        Quick spec sheet
                      </button>
                    </div>
                  )}
                </RoleGate>
              </div>
              <div aria-hidden="true" className="khatamband-divider opacity-80" />
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <section className="mt-10 rounded-2xl border border-slate-900/10 bg-white p-6 text-slate-950 shadow-[0_14px_40px_-28px_rgba(12,29,44,0.12)] dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white sm:p-8 lg:p-10">
          <div className="mb-8 flex flex-col gap-4 border-b border-slate-900/10 pb-6 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
                Feedback
              </p>
              <h2 className="font-display mt-1 text-2xl font-semibold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                Customer reviews
              </h2>
            </div>

            {canReview.canReview && (
              <button
                onClick={() => {
                  setEditingReview(null);
                  setShowReviewForm(true);
                }}
                className="inline-flex items-center gap-2 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <MessageSquare size={15} />
                Write a Review
              </button>
            )}

            {canReview.reason === "already_reviewed" && (
              <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 size={17} />
                You have reviewed this product
              </span>
            )}
          </div>

          {reviewsLoading ? (
            <div className="flex justify-center py-12">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            </div>
          ) : (
            <ReviewsList
              reviews={reviews}
              summary={reviewSummary}
              currentUserId={user?._id}
              onEditReview={handleEditReview}
              onDeleteReview={handleDeleteReview}
            />
          )}
        </section>
      </div>

      {/* Quick Spec Slide-Over Drawer (replaces centered modal) */}
      <ProductSpecDrawer
        open={showDetailsDrawer}
        onClose={() => setShowDetailsDrawer(false)}
        image={currentImage}
        imageAlt={product.name}
        imageMode="studio"
        kicker={product.category || "Products"}
        title={product.name}
        description={
          product.description ||
          "Authorized OEM products backed by Srinagar warranty and institutional support."
        }
        specs={specRows}
        primaryAction={
          isGovtClient
            ? {
                label: "Submit Enquiry",
                onClick: () => {
                  setShowDetailsDrawer(false);
                  handleSubmitEnquiry();
                },
              }
            : {
                label: outOfStock ? "Out of Stock" : "Add to Cart",
                disabled: outOfStock,
                onClick: () => {
                  setShowDetailsDrawer(false);
                  handleAddToCart();
                },
                icon: <ShoppingCart className="h-4 w-4" />,
              }
        }
        secondaryAction={{
          label: "Close",
          onClick: () => setShowDetailsDrawer(false),
        }}
      />

      <AnimatePresence>
        {showReviewForm && (
          <ReviewForm
            productId={id}
            orderId={canReview.orderId}
            existingReview={editingReview}
            onClose={() => {
              setShowReviewForm(false);
              setEditingReview(null);
            }}
            onSuccess={handleReviewSuccess}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
