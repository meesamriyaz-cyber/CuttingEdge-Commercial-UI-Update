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
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { useFocusEffect, useRouter } from "expo-router";
import { Minus, Plus, Trash2 } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { usePalette } from "@/theme/colors";

function getThumb(images?: Array<string | { url?: string; secure_url?: string }>): string | null {
  const first = images?.[0];
  if (!first) return null;
  if (typeof first === "string") return first;
  return first.secure_url || first.url || null;
}

export default function CartScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { items, pricing, loading, fetchCart, updateQuantity, removeItem } = useCartStore();
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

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

  const handleQty = async (productId: string, nextQty: number) => {
    if (nextQty < 1) return;
    setUpdatingId(productId);
    try {
      await updateQuantity(productId, nextQty);
    } catch (err: any) {
      Alert.alert("Quantity", err?.message || "Could not update quantity.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleRemove = async (productId: string) => {
    setUpdatingId(productId);
    try {
      await removeItem(productId);
    } catch (err: any) {
      Alert.alert("Cart", err?.message || "Could not remove item.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (!user) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Sign in to view your cart</Text>
        <Pressable
          onPress={() => router.push("/login")}
          style={[styles.primaryBtn, { backgroundColor: colors.accent, paddingHorizontal: 28 }]}
        >
          <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>Sign in</Text>
        </Pressable>
      </View>
    );
  }

  if (user.clientType !== "PRIVATE") {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Institutional Account</Text>
        <Text style={{ color: colors.muted, textAlign: "center" }}>
          Government accounts procure through enquiries and formal quotations.
        </Text>
        <Pressable
          onPress={() => router.push("/quotes")}
          style={[styles.primaryBtn, { backgroundColor: colors.accent, paddingHorizontal: 24 }]}
        >
          <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
            Open Quotes & Enquiries
          </Text>
        </Pressable>
      </View>
    );
  }

  if (loading && items.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.product?._id}
        contentContainerStyle={styles.list}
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
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>Your cart is empty</Text>
            <Pressable
              onPress={() => router.push("/(tabs)/products")}
              style={[styles.primaryBtn, { backgroundColor: colors.accent, paddingHorizontal: 24 }]}
            >
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                Browse Products
              </Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const thumb = getThumb(item.product?.images);
          const busy = updatingId === item.product?._id;
          return (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {thumb ? (
                <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" />
              ) : (
                <View style={[styles.thumb, { backgroundColor: colors.surfaceElevated }]} />
              )}
              <View style={styles.meta}>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                  {item.product?.name}
                </Text>
                <Text style={[styles.price, { color: colors.accent }]}>
                  {formatINR(item.product?.price || 0)}
                </Text>
                <View style={styles.controls}>
                  <Pressable
                    disabled={busy || item.quantity <= 1}
                    onPress={() => void handleQty(item.product._id, item.quantity - 1)}
                    style={[styles.stepBtn, { borderColor: colors.border }]}
                  >
                    <Minus size={14} color={colors.text} />
                  </Pressable>
                  <Text style={[styles.qty, { color: colors.text }]}>{item.quantity}</Text>
                  <Pressable
                    disabled={busy}
                    onPress={() => void handleQty(item.product._id, item.quantity + 1)}
                    style={[styles.stepBtn, { borderColor: colors.border }]}
                  >
                    <Plus size={14} color={colors.text} />
                  </Pressable>
                  <View style={{ flex: 1 }} />
                  <Pressable disabled={busy} onPress={() => void handleRemove(item.product._id)}>
                    <Trash2 size={18} color={colors.danger} />
                  </Pressable>
                </View>
              </View>
            </View>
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
            <Text style={{ color: colors.muted, fontSize: 13 }}>Taxable subtotal</Text>
            <Text style={{ color: colors.text, fontSize: 13 }}>
              {formatINR(pricing.taxableAmount, { maximumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={{ color: colors.muted, fontSize: 13 }}>CGST (9%) + SGST (9%)</Text>
            <Text style={{ color: colors.text, fontSize: 13 }}>
              {formatINR(pricing.totalTax, { maximumFractionDigits: 2 })}
            </Text>
          </View>
          <View style={[styles.row, { marginTop: 4 }]}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>Total</Text>
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>
              {formatINR(pricing.grandTotal, { maximumFractionDigits: 2 })}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/checkout")}
            style={[styles.primaryBtn, { backgroundColor: colors.accent, marginTop: 8 }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              Proceed to Checkout
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  emptyBox: { alignItems: "center", justifyContent: "center", paddingVertical: 80, gap: 14 },
  emptyTitle: { fontSize: 18, fontWeight: "700" },
  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    alignItems: "center",
  },
  thumb: { width: 72, height: 72, borderRadius: 8 },
  meta: { flex: 1, gap: 6 },
  name: { fontSize: 14, fontWeight: "600" },
  price: { fontSize: 14, fontWeight: "700" },
  controls: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  qty: { fontSize: 14, fontWeight: "700", minWidth: 18, textAlign: "center" },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    gap: 6,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  primaryBtn: { paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
});
