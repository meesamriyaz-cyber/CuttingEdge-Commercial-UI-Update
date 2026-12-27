import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FileText, Heart, Package, ShoppingCart } from "lucide-react-native";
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
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [requirements, setRequirements] = useState("");

  const isPrivate = user?.clientType === "PRIVATE";
  const isGovtVerified =
    user?.clientType === "PUBLIC" && user?.govtValidationStatus === "VERIFIED";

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
  }, [loadProduct]);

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
      Alert.alert("Details required", "Describe your quantity, delivery, or spec requirements.");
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
      Alert.alert("Enquiry submitted", "Our team will issue a formal quotation shortly.");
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

  const imageUrl = getImageUrl(product.images?.[0]);
  const outOfStock = typeof product.stock === "number" && product.stock <= 0;
  const metaLine = [
    product.category,
    product.sku ? `SKU ${product.sku}` : null,
    product.hsn ? `HSN ${product.hsn}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title={product.category || "Product"}
        showBack
        rightAction={
          user && isPrivate ? (
            <Pressable
              onPress={() => void handleToggleWishlist()}
              style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
              hitSlop={8}
            >
              <Heart
                size={19}
                color={inWishlist ? colors.danger : colors.text}
                fill={inWishlist ? colors.danger : "transparent"}
              />
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        <FadeSlideIn delay={0} offsetY={12} style={styles.mediaWrap}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.heroImage} contentFit="cover" />
          ) : (
            <View
              style={[
                styles.heroImage,
                styles.heroPlaceholder,
                { backgroundColor: colors.surfaceElevated },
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
          <FadeSlideIn delay={130} offsetY={12} style={styles.padded}>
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

        {user && !(isPrivate && product.segment === "CONSUMER") && !isGovtVerified ? (
          <FadeSlideIn delay={170} offsetY={12} style={styles.padded}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaWrap: { padding: 16, paddingBottom: 4 },
  heroImage: { width: "100%", height: 280, borderRadius: 22 },
  heroPlaceholder: { alignItems: "center", justifyContent: "center" },
  section: { padding: 16, gap: 8 },
  padded: { paddingHorizontal: 16, paddingTop: 12 },
  metaLine: { fontSize: 12, fontWeight: "500" },
  title: { fontSize: 24, fontWeight: "800", lineHeight: 30, letterSpacing: -0.4 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8, marginTop: 4 },
  price: { fontSize: 26, fontWeight: "800", fontVariant: ["tabular-nums"] },
  gstNote: { fontSize: 12 },
  guestNote: { fontSize: 13.5, lineHeight: 20, marginTop: 4 },
  stockText: { fontSize: 13, fontWeight: "700" },
  card: {
    padding: 18,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  cardHeading: { fontSize: 15, fontWeight: "700" },
  description: { fontSize: 14, lineHeight: 21 },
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
