import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LogIn,
  Package,
  Star,
} from "lucide-react";
import { API_URL } from "../../api/client";
import ProductSpecDrawer from "../../components/ProductSpecDrawer";
import { Button } from "../../components/ui";
import { getCategoryFallbackImage, getProductImages } from "../../utils/productImages";

export default function ProductDetailsGuest() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showSpecDrawer, setShowSpecDrawer] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewSort, setReviewSort] = useState("newest");

  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`${API_URL}/public/products/${id}`, {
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
  }, [id]);

  useEffect(() => {
    async function loadReviews() {
      setReviewsLoading(true);
      try {
        const res = await fetch(
          `${API_URL}/public/products/${id}/reviews?page=${reviewPage}&limit=5&sort=${reviewSort}`,
          { cache: "no-store" },
        );
        const data = await res.json();
        if (res.ok) {
          setReviews(data.reviews || []);
          setReviewSummary(data.summary || null);
        }
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        setReviewsLoading(false);
      }
    }

    loadReviews();
  }, [id, reviewPage, reviewSort]);

  const productImageUrls = product ? getProductImages(product) : [];
  const displayImages = product
    ? productImageUrls.length > 0
      ? productImageUrls
      : [getCategoryFallbackImage(product.category || product.name)]
    : [];
  const hasImages = displayImages.length > 0;
  const currentImage = displayImages[currentImageIndex] || displayImages[0];

  const nextImage = () =>
    setCurrentImageIndex((index) =>
      index === displayImages.length - 1 ? 0 : index + 1,
    );

  const prevImage = () =>
    setCurrentImageIndex((index) =>
      index === 0 ? displayImages.length - 1 : index - 1,
    );

  const renderStars = (rating) =>
    [...Array(5)].map((_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < Math.round(rating || 0)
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
          <h1 className="font-display text-2xl font-semibold">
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
    { label: "Category", value: product.category || "Hardware" },
    { label: "SKU", value: product.sku || "On Request" },
    { label: "Procurement", value: "GeM & Direct Order" },
    { label: "Support", value: "Srinagar Onsite Care" },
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

        {/* Studio Gallery + Sticky Spec Ledger */}
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          {/* Left: Studio Gallery */}
          <div className="min-w-0 space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-slate-900/10 bg-[#f2f5f8] dark:border-white/10 sm:aspect-[5/4]">
              {hasImages ? (
                <img
                  src={currentImage}
                  alt={product.name}
                  className="h-full w-full object-contain p-8 mix-blend-multiply transition-transform duration-500 sm:p-12"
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

          {/* Right: Sticky Spec Card matching ProductSpecDrawer */}
          <div className="min-w-0 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-slate-900/10 bg-white text-slate-950 shadow-[0_18px_50px_-28px_rgba(12,29,44,0.16)] dark:border-white/10 dark:bg-[#0c1d2c] dark:text-white dark:shadow-2xl">
              <div className="p-7 sm:p-8">
                <p className="font-mono text-xs font-medium tracking-wide text-amber-700 dark:text-amber-400">
                  {product.category || "Hardware"}
                  {product.sku ? ` · ${product.sku}` : ""}
                </p>

                <h1 className="font-display mt-2.5 text-balance break-words text-3xl font-semibold leading-[1.1] tracking-tight text-slate-950 [overflow-wrap:anywhere] dark:text-white sm:text-4xl">
                  {product.name}
                </h1>

                {(product.rating?.count > 0 || reviewSummary?.totalReviews > 0) && (
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-0.5">
                      {renderStars(product.rating?.average || reviewSummary?.averageRating)}
                    </div>
                    <span className="tabular-nums-mono text-sm font-semibold text-slate-950 dark:text-white">
                      {(product.rating?.average || reviewSummary?.averageRating || 0).toFixed(1)}
                    </span>
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      ({product.rating?.count || reviewSummary?.totalReviews || 0} review
                      {(product.rating?.count || reviewSummary?.totalReviews || 0) !== 1 ? "s" : ""})
                    </span>
                  </div>
                )}

                <p className="mt-4 break-words text-sm leading-relaxed text-slate-600 [overflow-wrap:anywhere] dark:text-slate-300 sm:text-[15px]">
                  {product.description || "Authorized OEM hardware backed by Srinagar warranty and institutional support."}
                </p>

                {/* Hairline Spec Ledger */}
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

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={() => navigate("/login")}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
                  >
                    <LogIn size={16} />
                    Sign in for pricing
                  </button>
                  <button
                    onClick={() => setShowSpecDrawer(true)}
                    className="inline-flex flex-1 items-center justify-center rounded-full border border-slate-900/15 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-amber-500/60 dark:border-white/20 dark:text-white dark:hover:border-white/50"
                  >
                    Quick spec sheet
                  </button>
                </div>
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

            <select
              value={reviewSort}
              onChange={(e) => setReviewSort(e.target.value)}
              className="w-full max-w-[200px] rounded-full border border-slate-900/15 bg-[#f4f6f8] px-4 py-2 text-sm text-slate-950 outline-none focus:border-amber-500 dark:border-white/15 dark:bg-[#081521] dark:text-white dark:focus:border-amber-400 sm:w-auto"
            >
              <option value="newest">Newest</option>
              <option value="highest">Highest Rating</option>
              <option value="lowest">Lowest Rating</option>
            </select>
          </div>

          {reviewSummary && reviewSummary.totalReviews > 0 && (
            <div className="mb-8 grid gap-6 border-b border-slate-900/10 pb-8 dark:border-white/10 md:grid-cols-[220px_1fr]">
              <div>
                <div className="font-display tabular-nums-mono text-5xl font-bold text-slate-950 dark:text-white">
                  {reviewSummary.averageRating.toFixed(1)}
                </div>
                <div className="mt-2 flex items-center gap-0.5">
                  {renderStars(reviewSummary.averageRating)}
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Based on {reviewSummary.totalReviews} verified reviews
                </p>
              </div>

              <div className="space-y-2.5 self-center">
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = reviewSummary.distribution?.[star] || 0;
                  const percentage =
                    reviewSummary.totalReviews > 0
                      ? (count / reviewSummary.totalReviews) * 100
                      : 0;
                  return (
                    <div key={star} className="flex items-center gap-3">
                      <span className="tabular-nums-mono w-4 text-xs font-medium text-slate-600 dark:text-slate-300">
                        {star}
                      </span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                        <div
                          className="h-full rounded-full bg-amber-500 dark:bg-amber-400"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="tabular-nums-mono w-8 text-right text-xs text-slate-500 dark:text-slate-400">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {reviewsLoading ? (
            <div className="flex justify-center py-10">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
            </div>
          ) : reviews.length > 0 ? (
            <div className="divide-y divide-slate-900/10 dark:divide-white/10">
              {reviews.map((review) => (
                <div key={review._id} className="py-6 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-sm font-semibold text-slate-950">
                      {review.user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-950 dark:text-white">
                        {review.user?.name || "Anonymous"}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1">
                        {renderStars(review.rating)}
                        <span className="tabular-nums-mono ml-2 text-xs text-slate-500 dark:text-slate-400">
                          {new Date(review.createdAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                  {review.title && (
                    <div className="font-display mt-3 text-base font-semibold text-slate-950 dark:text-white">
                      {review.title}
                    </div>
                  )}
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No reviews yet. Be the first to review this product after purchase.
            </p>
          )}

          {reviewSummary && reviewSummary.totalReviews > 5 && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setReviewPage((page) => page + 1)}
                className="rounded-full border border-slate-900/15 px-6 py-2.5 text-sm font-semibold text-slate-900 transition hover:border-amber-500 hover:text-amber-700 dark:border-white/20 dark:text-white dark:hover:border-amber-400 dark:hover:text-amber-400"
              >
                Load More Reviews
              </button>
            </div>
          )}
        </section>
      </div>

      <ProductSpecDrawer
        open={showSpecDrawer}
        onClose={() => setShowSpecDrawer(false)}
        image={currentImage}
        imageAlt={product.name}
        imageMode="studio"
        kicker={product.category || "Hardware"}
        title={product.name}
        description={
          product.description ||
          "Authorized OEM hardware backed by Srinagar warranty and institutional GeM procurement support."
        }
        specs={specRows}
        primaryAction={{
          label: "Login to order",
          onClick: () => {
            setShowSpecDrawer(false);
            navigate("/login");
          },
        }}
        secondaryAction={{
          label: "Close",
          onClick: () => setShowSpecDrawer(false),
        }}
      />
    </div>
  );
}
