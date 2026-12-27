import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, ThumbsUp, Flag, Edit, Trash2 } from "lucide-react";
import { markReviewHelpful, deleteReview } from "../api/reviews";
import { Modal } from "./ui/Modal";
import toast from "react-hot-toast";

export default function ReviewsList({
  reviews,
  summary,
  currentUserId = null,
  onEditReview,
  onDeleteReview,
}) {
  const [helpfulLoading, setHelpfulLoading] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  const handleHelpful = async (reviewId, isHelpful) => {
    setHelpfulLoading(reviewId);
    try {
      await markReviewHelpful(reviewId, isHelpful);
      if (onDeleteReview) {
        onDeleteReview(null, true);
      }
    } catch {
      toast.error("Failed to mark review as helpful");
    } finally {
      setHelpfulLoading(null);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteReview(reviewId);
      setConfirmDeleteId(null);
      toast.success("Review deleted");
      onDeleteReview?.(reviewId);
    } catch {
      toast.error("Failed to delete review");
    }
  };

  const handleReport = () => {
    toast.success("Thanks — our team will review this comment.");
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  const renderStars = (rating) =>
    [...Array(5)].map((_, index) => (
      <Star
        key={index}
        className={`h-4 w-4 ${
          index < rating ? "fill-amber-400 text-amber-400" : "text-slate-200 dark:text-slate-700"
        }`}
      />
    ));

  const getPercentage = (count) => {
    if (!summary?.totalReviews) return 0;
    return Math.round((count / summary.totalReviews) * 100);
  };

  return (
    <div className="min-w-0 space-y-6">
      {summary && summary.totalReviews > 0 && (
        <div className="min-w-0 rounded-2xl border border-slate-900/10 bg-[#f4f6f8] p-5 dark:border-white/10 dark:bg-[#081521] sm:p-6">
          <div className="flex min-w-0 flex-col gap-8 md:flex-row">
            <div className="min-w-0 text-center md:text-left">
              <div className="font-display tabular-nums-mono mb-2 text-5xl font-bold text-slate-950 dark:text-white">
                {summary.averageRating.toFixed(1)}
              </div>
              <div className="mb-2 flex items-center justify-center gap-0.5 md:justify-start">
                {renderStars(Math.round(summary.averageRating))}
              </div>
              <p className="tabular-nums-mono text-xs text-slate-500 dark:text-slate-400">
                Based on {summary.totalReviews} review{summary.totalReviews !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="min-w-0 flex-1 self-center">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="mb-2 flex items-center gap-3 last:mb-0">
                  <span className="tabular-nums-mono w-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {star}
                  </span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${getPercentage(summary.distribution[star])}%` }}
                      transition={{ duration: 0.5, delay: star * 0.06 }}
                      className="h-full rounded-full bg-amber-500 dark:bg-amber-400"
                    />
                  </div>
                  <span className="tabular-nums-mono w-8 text-right text-xs text-slate-500 dark:text-slate-400">
                    {summary.distribution[star]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="min-w-0 space-y-4">
        <AnimatePresence mode="popLayout">
          {reviews.map((review, index) => {
            const isOwner = currentUserId && review.user?._id === currentUserId;
            const isConfirming = confirmDeleteId === review._id;

            return (
              <motion.div
                key={review._id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ delay: index * 0.04 }}
                className="min-w-0 rounded-2xl border border-slate-900/10 bg-[#f4f6f8] p-5 dark:border-white/10 dark:bg-[#081521] sm:p-6"
              >
                <div className="mb-4 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-sm font-semibold text-slate-950">
                      {review.user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>
                    <div className="min-w-0">
                      <p className="break-words text-sm font-semibold text-slate-950 dark:text-white [overflow-wrap:anywhere]">
                        {review.user?.name || "Anonymous"}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {renderStars(review.rating)}
                        </div>
                        <span className="text-xs text-slate-400 dark:text-slate-500">/</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start">
                    {review.isVerifiedPurchase && (
                      <span className="hidden items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
                        <ThumbsUp className="h-3 w-3" />
                        Verified Purchase
                      </span>
                    )}

                    {isOwner &&
                      (isConfirming ? (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-600 dark:text-slate-300">
                            Delete?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDelete(review._id)}
                            className="text-xs font-semibold text-red-600 hover:underline dark:text-red-400"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-slate-500 hover:underline dark:text-slate-400"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditReview?.(review)}
                            className="rounded-lg p-2 transition-colors hover:bg-slate-900/5 dark:hover:bg-white/10"
                            title="Edit review"
                          >
                            <Edit className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(review._id)}
                            className="rounded-lg p-2 transition-colors hover:bg-red-50 dark:hover:bg-red-950/25"
                            title="Delete review"
                          >
                            <Trash2 className="h-4 w-4 text-red-500 dark:text-red-400" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                {review.title && (
                  <h4 className="mb-2 break-words font-semibold text-slate-950 dark:text-white [overflow-wrap:anywhere]">
                    {review.title}
                  </h4>
                )}

                <p className="mb-4 break-words leading-relaxed text-slate-600 dark:text-slate-300 [overflow-wrap:anywhere]">
                  {review.comment}
                </p>

                {review.images?.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {review.images.map((img, imgIndex) => (
                      <button
                        key={imgIndex}
                        type="button"
                        onClick={() => setLightboxImage(img.url)}
                        className="overflow-hidden rounded-lg border border-slate-900/10 transition-opacity hover:opacity-90 dark:border-white/15"
                      >
                        <img
                          src={img.url}
                          alt={`Review image ${imgIndex + 1}`}
                          className="h-20 w-20 object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/10 pt-4 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => handleHelpful(review._id, true)}
                    disabled={helpfulLoading === review._id}
                    className="flex items-center gap-2 text-sm tabular-nums text-slate-600 transition-colors hover:text-amber-700 disabled:opacity-50 dark:text-slate-300 dark:hover:text-amber-300"
                  >
                    <ThumbsUp className="h-4 w-4" />
                    Helpful ({review.helpfulVotes || 0})
                  </button>
                  <button
                    type="button"
                    onClick={handleReport}
                    className="flex items-center gap-2 text-sm text-slate-500 transition-colors hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
                  >
                    <Flag className="h-4 w-4" />
                    Report
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {reviews.length === 0 && (
          <div className="py-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-slate-900/10 bg-[#f4f6f8] dark:border-white/10 dark:bg-[#081521]">
              <Star className="h-8 w-8 text-slate-400 dark:text-slate-500" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-slate-950 dark:text-white">
              No reviews yet
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Be the first to review this product.
            </p>
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        title="Review Photo"
        size="lg"
      >
        {lightboxImage && (
          <img
            src={lightboxImage}
            alt="Review attachment"
            className="max-h-[70vh] w-full rounded-lg object-contain"
          />
        )}
      </Modal>
    </div>
  );
}
