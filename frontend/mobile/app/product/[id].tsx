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
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { Heart, ShoppingCart } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { usePalette } from "@/theme/colors";

interface ProductDetail {
  _id: string;
  name: string;
  description?: string;
  sku?: string;
  hsn?: string;
  category?: string;
  segment?: "CONSUMER" | "COMMERCIAL";
  price?: number;
  stock?: number;
  images?: Array<string | { url?: string; secure_url?: string }>;
}

function getImageUrl(img: string | { url?: string; secure_url?: string } | undefined): string | null {
  if (!img) return null;
  if (typeof img === "string") return img;
  return img.secure_url || img.url || null;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const addToCart = useCartStore((s) => s.addToCart);

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);

  // Govt enquiry quick form
  const [showEnquiry, setShowEnquiry] = useState(false);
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
      const data = (await apiRequest(endpoint, { skipAuth: !user })) as ProductDetail;
      setProduct(data);

      if (user) {
        try {
          const wish = await apiRequest(`/wishlist/check/${id}`);
          setInWishlist(Boolean(wish?.inWishlist));
        } catch {
          // Optional check
        }
      }
    } catch (err: any) {
      // Fallback to public endpoint if segment restriction hides product from authenticated route
      try {
        const pub = (await apiRequest(`/public/products/${id}`, { skipAuth: true })) as ProductDetail;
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
    } catch (err: any) {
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
    } catch (err: any) {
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
      setShowEnquiry(false);
      setRequirements("");
      Alert.alert("Enquiry submitted", "Our team will issue a formal quotation shortly.");
    } catch (err: any) {
      Alert.alert("Enquiry failed", err?.message || "Could not submit enquiry.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Product" }} />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Product" }} />
        <Text style={{ color: colors.danger, textAlign: "center" }}>
          {error || "Product not found"}
        </Text>
      </View>
    );
  }

  const imageUrl = getImageUrl(product.images?.[0]);
  const outOfStock = typeof product.stock === "number" && product.stock <= 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: product.category || "Product" }} />

      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={styles.heroImage} contentFit="cover" />
      ) : (
        <View style={[styles.heroImage, { backgroundColor: colors.surfaceElevated }]} />
      )}

      <View style={styles.section}>
        {product.category ? (
          <Text style={[styles.category, { color: colors.amber }]}>{product.category}</Text>
        ) : null}
        <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>

        <View style={styles.metaRow}>
          {product.sku ? (
            <Text style={[styles.meta, { color: colors.muted }]}>SKU: {product.sku}</Text>
          ) : null}
          {product.hsn ? (
            <Text style={[styles.meta, { color: colors.muted }]}>HSN: {product.hsn}</Text>
          ) : null}
        </View>

        {typeof product.price === "number" ? (
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.text }]}>
              {formatINR(product.price)}
            </Text>
            <Text style={[styles.gstNote, { color: colors.muted }]}>incl. 18% GST</Text>
          </View>
        ) : (
          <Text style={[styles.guestNote, { color: colors.muted }]}>
            Sign in to view pricing, availability, or request an official quote.
          </Text>
        )}

        {typeof product.stock === "number" ? (
          <Text
            style={[
              styles.stock,
              { color: outOfStock ? colors.danger : colors.success },
            ]}
          >
            {outOfStock ? "Out of stock" : `${product.stock} in stock`}
          </Text>
        ) : null}
      </View>

      {product.description ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.cardHeading, { color: colors.text }]}>Overview</Text>
          <Text style={[styles.description, { color: colors.muted }]}>
            {product.description}
          </Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {!user ? (
          <Pressable
            onPress={() => router.push("/login")}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              Sign in to order or enquire
            </Text>
          </Pressable>
        ) : isPrivate && product.segment === "CONSUMER" ? (
          <View style={styles.actionRow}>
            <Pressable
              disabled={busy || outOfStock}
              onPress={() => void handleAddToCart()}
              style={[
                styles.primaryBtn,
                {
                  flex: 1,
                  backgroundColor: outOfStock ? colors.surfaceElevated : colors.accent,
                },
              ]}
            >
              {busy ? (
                <ActivityIndicator color={colors.accentText} />
              ) : (
                <>
                  <ShoppingCart color={outOfStock ? colors.muted : colors.accentText} size={18} />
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
            </Pressable>
            <Pressable
              onPress={() => void handleToggleWishlist()}
              style={[
                styles.iconBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Heart
                size={20}
                color={inWishlist ? colors.danger : colors.text}
                fill={inWishlist ? colors.danger : "transparent"}
              />
            </Pressable>
          </View>
        ) : isGovtVerified ? (
          <View style={{ gap: 12 }}>
            {!showEnquiry ? (
              <Pressable
                onPress={() => setShowEnquiry(true)}
                style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                  Request Official Quote
                </Text>
              </Pressable>
            ) : (
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.cardHeading, { color: colors.text }]}>
                  Government Enquiry
                </Text>
                <TextInput
                  value={quantity}
                  onChangeText={setQuantity}
                  keyboardType="number-pad"
                  placeholder="Quantity"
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
                <Pressable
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
                </Pressable>
              </View>
            )}
          </View>
        ) : (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={{ color: colors.muted, fontSize: 13 }}>
              {user.clientType === "PUBLIC"
                ? "Verify your official government email to submit procurement enquiries."
                : "This product is available for institutional procurement enquiries."}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  container: { paddingBottom: 32 },
  heroImage: { width: "100%", height: 280 },
  section: { padding: 16, gap: 8 },
  category: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.8 },
  title: { fontSize: 22, fontWeight: "700", lineHeight: 28 },
  metaRow: { flexDirection: "row", gap: 14, flexWrap: "wrap" },
  meta: { fontSize: 12 },
  priceRow: { flexDirection: "row", alignItems: "baseline", gap: 8, marginTop: 4 },
  price: { fontSize: 24, fontWeight: "700" },
  gstNote: { fontSize: 12 },
  guestNote: { fontSize: 13, marginTop: 4, lineHeight: 19 },
  stock: { fontSize: 13, fontWeight: "600" },
  card: {
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  cardHeading: { fontSize: 15, fontWeight: "700" },
  description: { fontSize: 14, lineHeight: 21 },
  actions: { padding: 16 },
  actionRow: { flexDirection: "row", gap: 10 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 10,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  iconBtn: {
    width: 50,
    borderWidth: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  textarea: { minHeight: 88, textAlignVertical: "top" },
});
