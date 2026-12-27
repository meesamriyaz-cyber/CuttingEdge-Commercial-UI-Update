import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { ArrowRight, Building2, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useAppTheme } from "@/theme/colors";

function getThumb(images) {
  const first = images?.[0];
  if (!first) return null;
  if (typeof first === "string") return first;
  return first.secure_url || first.url || null;
}

export default function CartScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const {
    items,
    pricing,
    loading,
    fetchCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCartStore();
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      if (user?.clientType === "PRIVATE") {
        void fetchCart();
      }
    }, [user, fetchCart]),
  );

  useEffect(() => {
    if (!user) return;
    void fetchCart();
  }, [user, fetchCart]);

  const handleQty = async (productId, nextQty) => {
    if (nextQty < 1) return;
    setUpdatingId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      Alert.alert("Quantity", err?.message || "Could not update quantity.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId) => {
    setUpdatingId(productId);
    try {
      await removeItem(productId);
    } catch (err) {
      Alert.alert("Cart", err?.message || "Could not remove item.");
    } finally {
      setUpdatingId(null);
    }
  };

  const confirmRemove = (product) => {
    Alert.alert("Remove item", `Remove "${product?.name || "this item"}" from your cart?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => void handleRemove(product._id),
      },
    ]);
  };

  const confirmClearCart = () => {
    Alert.alert("Clear cart", "Remove all items from your cart?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear all",
        style: "destructive",
        onPress: async () => {
          try {
            await clearCart();
          } catch (err) {
            Alert.alert("Cart", err?.message || "Could not clear cart.");
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Cart"
        rightAction={
          user?.clientType === "PRIVATE" && items.length > 0 ? (
            <Pressable onPress={confirmClearCart} hitSlop={8} accessibilityLabel="Clear cart">
              <Text style={{ color: colors.danger, fontSize: 13, fontWeight: "700" }}>
                Clear
              </Text>
            </Pressable>
          ) : null
        }
      />

      {!user ? (
        <EmptyState
          icon={ShoppingCart}
          title="Sign in to view your cart"
          description="Save items, check delivery charges, and checkout securely with GST invoices."
          actionLabel="Sign in"
          onAction={() => router.push("/login")}
          colors={colors}
        />
      ) : user.clientType !== "PRIVATE" ? (
        <EmptyState
          icon={Building2}
          title="Institutional Account"
          description="Government accounts procure through formal enquiries and quotations."
          actionLabel="Open Quotes & Enquiries"
          onAction={() => router.push("/quotes")}
          colors={colors}
        />
      ) : loading && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            keyExtractor={(item) => item.product?._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={async () => {
                  setRefreshing(true);
                  await fetchCart();
                  setRefreshing(false);
                }}
                tintColor={colors.accent}
              />
            }
            ListEmptyComponent={
              <EmptyState
                icon={ShoppingCart}
                title="Your cart is empty"
                description="Browse computing, printing, power, and workspace products to add items."
                actionLabel="Browse Products"
                onAction={() => router.push("/(tabs)/products")}
                colors={colors}
              />
            }
            renderItem={({ item, index }) => {
              const thumb = getThumb(item.product?.images);
              const busy = updatingId === item.product?._id;
              const stock = typeof item.product?.stock === "number" ? item.product.stock : null;
              return (
                <FadeSlideIn delay={Math.min(index * 40, 200)} offsetY={12}>
                  <View
                    style={[
                      styles.card,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Pressable
                      onPress={() => router.push(`/product/${item.product._id}`)}
                      accessibilityLabel={`View ${item.product?.name}`}
                    >
                      {thumb ? (
                        <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" />
                      ) : (
                        <View
                          style={[styles.thumb, { backgroundColor: colors.surfaceElevated }]}
                        />
                      )}
                    </Pressable>
                    <View style={styles.meta}>
                      <Pressable onPress={() => router.push(`/product/${item.product._id}`)}>
                        <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                          {item.product?.name}
                        </Text>
                      </Pressable>
                      <Text style={[styles.price, { color: colors.accent }]}>
                        {formatINR((item.product?.price || 0) * item.quantity)}
                      </Text>
                      {stock !== null && stock <= 3 ? (
                        <Text
                          style={{
                            fontSize: 11.5,
                            fontWeight: "600",
                            color: stock <= 0 ? colors.danger : colors.amber,
                          }}
                        >
                          {stock <= 0 ? "Out of stock" : `Only ${stock} left in stock`}
                        </Text>
                      ) : null}
                      <View style={styles.controls}>
                        <View
                          style={[
                            styles.stepper,
                            { backgroundColor: colors.surfaceElevated },
                          ]}
                        >
                          <Pressable
                            disabled={busy || item.quantity <= 1}
                            onPress={() => void handleQty(item.product._id, item.quantity - 1)}
                            style={styles.stepBtn}
                            hitSlop={6}
                            accessibilityLabel="Decrease quantity"
                          >
                            <Minus
                              size={14}
                              color={item.quantity <= 1 ? colors.muted : colors.text}
                            />
                          </Pressable>
                          <Text style={[styles.qty, { color: colors.text }]}>
                            {item.quantity}
                          </Text>
                          <Pressable
                            disabled={busy || (stock !== null && item.quantity >= stock)}
                            onPress={() => void handleQty(item.product._id, item.quantity + 1)}
                            style={styles.stepBtn}
                            hitSlop={6}
                            accessibilityLabel="Increase quantity"
                          >
                            <Plus
                              size={14}
                              color={
                                stock !== null && item.quantity >= stock
                                  ? colors.muted
                                  : colors.text
                              }
                            />
                          </Pressable>
                        </View>
                        <View style={{ flex: 1 }} />
                        <Pressable
                          disabled={busy}
                          onPress={() => confirmRemove(item.product)}
                          style={[styles.trashBtn, { backgroundColor: colors.dangerSoft }]}
                          hitSlop={6}
                          accessibilityLabel="Remove item"
                        >
                          <Trash2 size={16} color={colors.danger} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </FadeSlideIn>
              );
            }}
          />

          {items.length > 0 ? (
            <View
              style={[
                styles.footer,
                { backgroundColor: colors.surface, borderTopColor: colors.border },
              ]}
            >
              <View style={styles.row}>
                <Text style={[styles.summaryLabel, { color: colors.muted }]}>
                  Taxable subtotal
                </Text>
                <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                  {formatINR(pricing.taxableAmount, { maximumFractionDigits: 2 })}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={[styles.summaryLabel, { color: colors.muted }]}>
                  CGST (9%) + SGST (9%)
                </Text>
                <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                  {formatINR(pricing.totalTax, { maximumFractionDigits: 2 })}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <View style={styles.row}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>Total</Text>
                <Text style={[styles.totalVal, { color: colors.text }]}>
                  {formatINR(pricing.grandTotal, { maximumFractionDigits: 2 })}
                </Text>
              </View>
              <ScalePressable
                onPress={() => router.push("/checkout")}
                style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                  Proceed to Checkout
                </Text>
                <ArrowRight size={17} color={colors.accentText} />
              </ScalePressable>
            </View>
          ) : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    flexDirection: "row",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: 12,
    gap: 12,
    alignItems: "center",
  },
  thumb: { width: 80, height: 80, borderRadius: 14 },
  meta: { flex: 1, gap: 6 },
  name: { fontSize: 14, fontWeight: "700", lineHeight: 19 },
  price: { fontSize: 15, fontWeight: "800", fontVariant: ["tabular-nums"] },
  controls: { flexDirection: "row", alignItems: "center" },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 8,
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  qty: {
    fontSize: 14,
    fontWeight: "700",
    minWidth: 20,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  trashBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 7,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { fontSize: 13 },
  summaryVal: { fontSize: 13, fontWeight: "600", fontVariant: ["tabular-nums"] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 4 },
  totalLabel: { fontSize: 16, fontWeight: "700" },
  totalVal: { fontSize: 20, fontWeight: "800", fontVariant: ["tabular-nums"] },
  primaryBtn: {
    marginTop: 8,
    flexDirection: "row",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
});
