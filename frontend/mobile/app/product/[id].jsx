import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FileText,
  Heart,
  MapPin,
  Package,
  Share2,
  ShoppingCart,
  Star,
  ThumbsUp,
} from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { BottomSheet } from "@/components/BottomSheet";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable, ShimmerBlock } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useAppTheme } from "@/theme/colors";

function getImageUrl(img) {
  if (!img) return null;
  if (typeof img === "string") return img;
  return img.secure_url || img.url || null;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const { colors } = useAppTheme();
  const { width: screenWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  // Delivery check state
  const [pincode, setPincode] = useState("");
  const [deliveryResult, setDeliveryResult] = useState(null);
  const [checkingPincode, setCheckingPincode] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewSummary, setReviewSummary] = useState(null);
  const [canReviewInfo, setCanReviewInfo] = useState(null);
  const [reviewSheetOpen, setReviewSheetOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);

  // Government enquiry state
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [requirements, setRequirements] = useState("");

  const isPrivate = user?.clientType === "PRIVATE";
  const isGovtVerified =
    user?.clientType === "PUBLIC" && user?.govtValidationStatus === "VERIFIED";

  const galleryWidth = Math.max(screenWidth - 32, 240);

  const imageUrls = useMemo(() => {
    const raw = Array.isArray(product?.images) ? product.images : [];
    return raw.map(getImageUrl).filter(Boolean);
  }, [product?.images]);

  const loadReviews = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiRequest(`/public/products/${id}/reviews?limit=5`, {
        skipAuth: true,
      });
      setReviews(Array.isArray(data?.reviews) ? data.reviews : []);
      setReviewSummary(data?.summary || null);
    } catch {
      // Reviews are optional
    }

    if (user) {
      try {
        const eligibility = await apiRequest(`/reviews/can-review/${id}`);
        setCanReviewInfo(eligibility || null);
      } catch {
        setCanReviewInfo(null);
      }
    } else {
      setCanReviewInfo(null);
    }
  }, [id, user]);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const endpoint = user ? `/products/${id}` : `/public/products/${id}`;
      const data = await apiRequest(endpoint, { skipAuth: !user });
      setProduct(data);

      if (user) {
        try {
          const wish = await apiRequest(`/wishlist/check/${id}`);
          setInWishlist(Boolean(wish?.inWishlist));
        } catch {
          // Optional check
        }
      }
    } catch (err) {
      try {
        const pub = await apiRequest(`/public/products/${id}`, { skipAuth: true });
        setProduct(pub);
      } catch {
        setError(err?.message || "Could not load product");
      }
    } finally {
      setLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    void loadProduct();
    void loadReviews();
  }, [loadProduct, loadReviews]);

  const handleShare = async () => {
    if (!product) return;
    try {
      const url = `https://commerce.cuttingedge-enterprises.in/products/${product._id}`;
      await Share.share({
        title: product.name,
        message: `${product.name}\n${url}`,
        url,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleCheckDelivery = async () => {
    const cleaned = pincode.trim();
    if (!/^\d{6}$/.test(cleaned)) {
      Alert.alert("Invalid pincode", "Enter a valid 6-digit pincode.");
      return;
    }
    setCheckingPincode(true);
    try {
      const res = await apiRequest("/delivery/check", {
        method: "POST",
        skipAuth: true,
        body: {
          pincode: cleaned,
          orderTotal: typeof product?.price === "number" ? product.price : 0,
        },
      });
      setDeliveryResult(res);
    } catch (err) {
      Alert.alert("Delivery check", err?.message || "Could not check pincode.");
    } finally {
      setCheckingPincode(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!product || !canReviewInfo?.orderId) return;
    if (!reviewComment.trim()) {
      Alert.alert("Review required", "Write a short comment about your experience.");
      return;
    }
    setReviewBusy(true);
    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: {
          productId: product._id,
          orderId: canReviewInfo.orderId,
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
        },
      });
      setReviewSheetOpen(false);
      setReviewTitle("");
      setReviewComment("");
      setReviewRating(5);
      await loadReviews();
      Alert.alert("Thank you", "Your review has been submitted for approval.");
    } catch (err) {
      Alert.alert("Review failed", err?.message || "Could not submit review.");
    } finally {
      setReviewBusy(false);
    }
  };

  const handleMarkHelpful = async (reviewId) => {
    if (!user) {
      router.push("/login");
      return;
    }
    try {
      await apiRequest(`/reviews/${reviewId}/helpful`, { method: "POST" });
      await loadReviews();
    } catch {
      // Ignore duplicate or offline errors silently
    }
  };

  const handleAddToCart = async () => {
    if (!product) return;
    setBusy(true);
    try {
      await addToCart(product._id, 1);
      Alert.alert("Added to cart", `${product.name} was added to your cart.`, [
        { text: "Keep browsing", style: "cancel" },
        { text: "View cart", onPress: () => router.push("/(tabs)/cart") },
      ]);
    } catch (err) {
      Alert.alert("Could not add to cart", err?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleWishlist = async () => {
    if (!product || !user) return;
    try {
      if (inWishlist) {
        await apiRequest("/wishlist/remove", {
          method: "POST",
          body: { productId: product._id },
        });
        setInWishlist(false);
      } else {
        await apiRequest("/wishlist/add", {
          method: "POST",
          body: { productId: product._id },
        });
        setInWishlist(true);
      }
    } catch (err) {
      Alert.alert("Wishlist", err?.message || "Could not update wishlist.");
    }
  };

  const handleGovtEnquiry = async () => {
    if (!product) return;
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    if (!requirements.trim()) {
      Alert.alert(
        "Details required",
        "Describe your quantity, delivery, or spec requirements.",
      );
      return;
    }

    setBusy(true);
    try {
      await apiRequest("/govt/enquiries", {
        method: "POST",
        body: {
          productId: product._id,
          quantity: qty,
          requirements: requirements.trim(),
        },
      });
      setEnquiryOpen(false);
      setRequirements("");
      Alert.alert(
        "Enquiry submitted",
        "Our team will issue a formal quotation shortly.",
      );
    } catch (err) {
      Alert.alert("Enquiry failed", err?.message || "Could not submit enquiry.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <AppHeader title="Product" showBack />
        <View style={{ padding: 16, gap: 14 }}>
          <ShimmerBlock width="100%" height={280} borderRadius={22} colors={colors} />
          <ShimmerBlock width="35%" height={12} colors={colors} />
          <ShimmerBlock width="85%" height={24} colors={colors} />
          <ShimmerBlock width="50%" height={18} colors={colors} />
        </View>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <AppHeader title="Product" showBack />
        <EmptyState
          icon={Package}
          title="Product unavailable"
          description={error || "Product not found"}
          actionLabel="Go back"
          onAction={() => router.back()}
          colors={colors}
        />
      </View>
    );
  }

  const outOfStock = typeof product.stock === "number" && product.stock <= 0;
  const metaLine = [
    product.category,
    product.sku ? `SKU ${product.sku}` : null,
    product.hsn ? `HSN ${product.hsn}` : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const avgRating = Number(reviewSummary?.averageRating || product.rating?.average || 0);
  const totalReviews = Number(reviewSummary?.totalReviews || product.rating?.count || 0);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title={product.category || "Product"}
        showBack
        rightAction={
          <>
            <Pressable
              onPress={() => void handleShare()}
              style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
              hitSlop={8}
              accessibilityLabel="Share product"
            >
              <Share2 size={18} color={colors.text} />
            </Pressable>
            {user && isPrivate ? (
              <Pressable
                onPress={() => void handleToggleWishlist()}
                style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
                hitSlop={8}
                accessibilityLabel={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart
                  size={18}
                  color={inWishlist ? colors.danger : colors.text}
                  fill={inWishlist ? colors.danger : "transparent"}
                />
              </Pressable>
            ) : null}
          </>
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 112 }}
      >
        <FadeSlideIn delay={0} offsetY={12} style={styles.mediaWrap}>
          {imageUrls.length > 0 ? (
            <>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  const idx = Math.round(e.nativeEvent.contentOffset.x / galleryWidth);
                  setActiveImage(Math.max(0, Math.min(idx, imageUrls.length - 1)));
                }}
              >
                {imageUrls.map((uri, idx) => (
                  <Image
                    key={`${uri}-${idx}`}
                    source={{ uri }}
                    style={[styles.heroImage, { width: galleryWidth }]}
                    contentFit="cover"
                  />
                ))}
              </ScrollView>
              {imageUrls.length > 1 ? (
                <View style={styles.dotsRow}>
                  {imageUrls.map((_, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.dot,
                        {
                          width: idx === activeImage ? 18 : 6,
                          backgroundColor:
                            idx === activeImage ? colors.accent : colors.borderStrong,
                        },
                      ]}
                    />
                  ))}
                </View>
              ) : null}
            </>
          ) : (
            <View
              style={[
                styles.heroImage,
                styles.heroPlaceholder,
                { width: galleryWidth, backgroundColor: colors.surfaceElevated },
              ]}
            >
              <Package size={44} color={colors.muted} />
            </View>
          )}
        </FadeSlideIn>

        <FadeSlideIn delay={70} offsetY={12} style={styles.section}>
          {metaLine ? (
            <Text style={[styles.metaLine, { color: colors.muted }]}>{metaLine}</Text>
          ) : null}
          <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>

          {totalReviews > 0 ? (
            <View style={styles.ratingSummaryRow}>
              <Star size={14} color={colors.amber} fill={colors.amber} />
              <Text style={[styles.ratingBold, { color: colors.text }]}>
                {avgRating.toFixed(1)}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12.5 }}>
                ({totalReviews} review{totalReviews === 1 ? "" : "s"})
              </Text>
            </View>
          ) : null}

          {typeof product.price === "number" ? (
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.text }]}>
                {formatINR(product.price)}
              </Text>
              <Text style={[styles.gstNote, { color: colors.muted }]}>incl. 18% GST</Text>
            </View>
          ) : (
            <Text style={[styles.guestNote, { color: colors.muted }]}>
              Sign in to view pricing, stock availability, or request an official quote.
            </Text>
          )}

          {typeof product.stock === "number" ? (
            <Text
              style={[
                styles.stockText,
                { color: outOfStock ? colors.danger : colors.success },
              ]}
            >
              {outOfStock ? "Out of stock" : `${product.stock} available in stock`}
            </Text>
          ) : null}
        </FadeSlideIn>

        {product.description ? (
          <FadeSlideIn delay={120} offsetY={12} style={styles.padded}>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cardHeading, { color: colors.text }]}>Overview</Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                {product.description}
              </Text>
            </View>
          </FadeSlideIn>
        ) : null}

        <FadeSlideIn delay={150} offsetY={12} style={styles.padded}>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardTitleRow}>
              <MapPin size={16} color={colors.accent} />
              <Text style={[styles.cardHeading, { color: colors.text }]}>
                Check Delivery Availability
              </Text>
            </View>
            <View style={styles.pincodeRow}>
              <TextInput
                value={pincode}
                onChangeText={setPincode}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="Enter 6-digit pincode (e.g. 190001)"
                placeholderTextColor={colors.muted}
                style={[
                  styles.pincodeInput,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
              <Pressable
                disabled={checkingPincode}
                onPress={() => void handleCheckDelivery()}
                style={[styles.checkBtn, { backgroundColor: colors.accentSoft }]}
              >
                {checkingPincode ? (
                  <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                  <Text style={{ color: colors.accent, fontWeight: "700", fontSize: 13.5 }}>
                    Check
                  </Text>
                )}
              </Pressable>
            </View>
            {deliveryResult ? (
              <Text
                style={{
                  fontSize: 12.5,
                  fontWeight: "600",
                  color: deliveryResult.serviceable ? colors.success : colors.danger,
                }}
              >
                {deliveryResult.message}
                {deliveryResult.serviceable && deliveryResult.distanceKm
                  ? ` · approx. ${deliveryResult.distanceKm} km`
                  : ""}
              </Text>
            ) : (
              <Text style={{ fontSize: 12, color: colors.muted }}>
                Currently delivering across Kashmir Division.
              </Text>
            )}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={180} offsetY={12} style={styles.padded}>
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardTitleRowSpace}>
              <Text style={[styles.cardHeading, { color: colors.text }]}>
                Customer Reviews{totalReviews > 0 ? ` (${totalReviews})` : ""}
              </Text>
              {canReviewInfo?.canReview ? (
                <Pressable onPress={() => setReviewSheetOpen(true)} hitSlop={8}>
                  <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "700" }}>
                    Write review
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {reviewSummary && reviewSummary.totalReviews > 0 ? (
              <View style={styles.breakdown}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = Number(reviewSummary.distribution?.[star] || 0);
                  const pct =
                    reviewSummary.totalReviews > 0
                      ? (count / reviewSummary.totalReviews) * 100
                      : 0;
                  return (
                    <View key={star} style={styles.barRow}>
                      <Text style={[styles.barLabel, { color: colors.muted }]}>{star}</Text>
                      <Star size={11} color={colors.amber} fill={colors.amber} />
                      <View
                        style={[
                          styles.barTrack,
                          { backgroundColor: colors.surfaceElevated },
                        ]}
                      >
                        <View
                          style={[
                            styles.barFill,
                            { width: `${pct}%`, backgroundColor: colors.amber },
                          ]}
                        />
                      </View>
                      <Text style={[styles.barCount, { color: colors.muted }]}>
                        {count}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {reviews.length === 0 ? (
              <Text style={{ color: colors.muted, fontSize: 13.5, lineHeight: 20 }}>
                No reviews yet. Delivered buyers can share feedback here.
              </Text>
            ) : (
              <View style={styles.reviewsList}>
                {reviews.map((rev, idx) => (
                  <View
                    key={rev._id}
                    style={[
                      styles.reviewItem,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: colors.border,
                        paddingTop: 12,
                      },
                    ]}
                  >
                    <View style={styles.reviewHeader}>
                      <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={12}
                            color={colors.amber}
                            fill={n <= rev.rating ? colors.amber : "transparent"}
                          />
                        ))}
                      </View>
                      <Text style={{ color: colors.muted, fontSize: 12 }}>
                        {rev.user?.name || "Verified Buyer"}
                      </Text>
                    </View>
                    {rev.title ? (
                      <Text style={{ color: colors.text, fontSize: 14, fontWeight: "700" }}>
                        {rev.title}
                      </Text>
                    ) : null}
                    <Text
                      style={{ color: colors.textSecondary, fontSize: 13.5, lineHeight: 19 }}
                    >
                      {rev.comment}
                    </Text>
                    <View style={styles.reviewFooter}>
                      <Text style={{ color: colors.muted, fontSize: 11.5 }}>
                        {rev.createdAt
                          ? new Date(rev.createdAt).toLocaleDateString("en-IN")
                          : ""}
                      </Text>
                      <Pressable
                        onPress={() => void handleMarkHelpful(rev._id)}
                        style={styles.helpfulBtn}
                        hitSlop={6}
                      >
                        <ThumbsUp size={12} color={colors.muted} />
                        <Text style={{ color: colors.muted, fontSize: 12, fontWeight: "600" }}>
                          Helpful{rev.helpfulVotes ? ` (${rev.helpfulVotes})` : ""}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </FadeSlideIn>

        {user && !(isPrivate && product.segment === "CONSUMER") && !isGovtVerified ? (
          <FadeSlideIn delay={200} offsetY={12} style={styles.padded}>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={{ color: colors.muted, fontSize: 13.5, lineHeight: 20 }}>
                {user.clientType === "PUBLIC"
                  ? "Verify your official government email to submit procurement enquiries."
                  : "This product is reserved for institutional procurement enquiries."}
              </Text>
            </View>
          </FadeSlideIn>
        ) : null}
      </ScrollView>

      <View
        style={[
          styles.stickyBar,
          {
            backgroundColor: colors.surfaceGlass,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, 14),
          },
        ]}
      >
        {!user ? (
          <ScalePressable
            onPress={() => router.push("/login")}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              Sign in to order or enquire
            </Text>
          </ScalePressable>
        ) : isPrivate && product.segment === "CONSUMER" ? (
          <ScalePressable
            disabled={busy || outOfStock}
            onPress={() => void handleAddToCart()}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: outOfStock ? colors.surfaceElevated : colors.accent,
              },
            ]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <>
                <ShoppingCart
                  color={outOfStock ? colors.muted : colors.accentText}
                  size={18}
                />
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: outOfStock ? colors.muted : colors.accentText },
                  ]}
                >
                  {outOfStock ? "Out of stock" : "Add to Cart"}
                </Text>
              </>
            )}
          </ScalePressable>
        ) : isGovtVerified ? (
          <ScalePressable
            onPress={() => setEnquiryOpen(true)}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <FileText color={colors.accentText} size={18} />
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              Request Official Quote
            </Text>
          </ScalePressable>
        ) : (
          <ScalePressable
            onPress={() => router.push("/quotes")}
            style={[styles.primaryBtn, { backgroundColor: colors.surfaceElevated }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.text }]}>
              Open Quotes & Enquiries
            </Text>
          </ScalePressable>
        )}
      </View>

      <BottomSheet
        visible={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title="Government Enquiry"
        subtitle={product.name}
        footer={
          <ScalePressable
            disabled={busy}
            onPress={() => void handleGovtEnquiry()}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                Submit Enquiry
              </Text>
            )}
          </ScalePressable>
        }
      >
        <View style={{ gap: 6 }}>
          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Quantity</Text>
          <TextInput
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="number-pad"
            placeholder="1"
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>
        <View style={{ gap: 6 }}>
          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Requirements</Text>
          <TextInput
            value={requirements}
            onChangeText={setRequirements}
            multiline
            numberOfLines={4}
            placeholder="Specifications, delivery timeline, or tender notes..."
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              styles.textarea,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>
      </BottomSheet>

      <BottomSheet
        visible={reviewSheetOpen}
        onClose={() => setReviewSheetOpen(false)}
        title="Write a Review"
        subtitle={product.name}
        footer={
          <ScalePressable
            disabled={reviewBusy}
            onPress={() => void handleSubmitReview()}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            {reviewBusy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                Submit Review
              </Text>
            )}
          </ScalePressable>
        }
      >
        <View style={{ gap: 8 }}>
          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Rating</Text>
          <View style={styles.ratingPicker}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable key={star} onPress={() => setReviewRating(star)} hitSlop={6}>
                <Star
                  size={28}
                  color={colors.amber}
                  fill={star <= reviewRating ? colors.amber : "transparent"}
                />
              </Pressable>
            ))}
          </View>
        </View>
        <View style={{ gap: 6 }}>
          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>
            Title (optional)
          </Text>
          <TextInput
            value={reviewTitle}
            onChangeText={setReviewTitle}
            placeholder="Summarize your experience"
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>
        <View style={{ gap: 6 }}>
          <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Review</Text>
          <TextInput
            value={reviewComment}
            onChangeText={setReviewComment}
            multiline
            numberOfLines={4}
            placeholder="Share details about build quality, delivery, or performance..."
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              styles.textarea,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaWrap: { padding: 16, paddingBottom: 4, gap: 10 },
  heroImage: { height: 280, borderRadius: 22 },
  heroPlaceholder: { alignItems: "center", justifyContent: "center" },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dot: { height: 6, borderRadius: 3 },
  section: { padding: 16, gap: 8 },
  padded: { paddingHorizontal: 16, paddingTop: 12 },
  metaLine: { fontSize: 12, fontWeight: "500" },
  title: { fontSize: 24, fontWeight: "800", lineHeight: 30, letterSpacing: -0.4 },
  ratingSummaryRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  ratingBold: { fontSize: 13.5, fontWeight: "700", fontVariant: ["tabular-nums"] },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8, marginTop: 4 },
  price: { fontSize: 26, fontWeight: "800", fontVariant: ["tabular-nums"] },
  gstNote: { fontSize: 12 },
  guestNote: { fontSize: 13.5, lineHeight: 20, marginTop: 4 },
  stockText: { fontSize: 13, fontWeight: "700" },
  card: {
    padding: 18,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  cardTitleRowSpace: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardHeading: { fontSize: 15, fontWeight: "700" },
  description: { fontSize: 14, lineHeight: 21 },
  pincodeRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  pincodeInput: {
    flex: 1,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    minHeight: 44,
    fontVariant: ["tabular-nums"],
  },
  checkBtn: {
    paddingHorizontal: 18,
    borderRadius: 12,
    minHeight: 44,
    minWidth: 74,
    alignItems: "center",
    justifyContent: "center",
  },
  breakdown: { gap: 5, paddingBottom: 4 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  barLabel: { width: 10, fontSize: 12, fontWeight: "600", fontVariant: ["tabular-nums"] },
  barTrack: { flex: 1, height: 6, borderRadius: 3, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 3 },
  barCount: { width: 20, fontSize: 11.5, textAlign: "right", fontVariant: ["tabular-nums"] },
  reviewsList: { gap: 12 },
  reviewItem: { gap: 5 },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  starsRow: { flexDirection: "row", gap: 2 },
  reviewFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  helpfulBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
  ratingPicker: { flexDirection: "row", gap: 12, paddingVertical: 4 },
  stickyBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    minHeight: 50,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  sheetLabel: { fontSize: 13, fontWeight: "600" },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  textarea: { minHeight: 100, textAlignVertical: "top" },
});
