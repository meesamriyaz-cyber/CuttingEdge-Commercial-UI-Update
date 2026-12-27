import { useCallback, useState } from "react";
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
import { Heart, Trash2 } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAppTheme } from "@/theme/colors";

function getThumb(images) {
  const first = images?.[0];
  if (!first) return null;
  if (typeof first === "string") return first;
  return first.secure_url || first.url || null;
}

export default function WishlistScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWishlist = useCallback(async () => {
    try {
      const data = await apiRequest("/wishlist");
      setEntries(Array.isArray(data?.wishlist) ? data.wishlist.filter((w) => w?.product) : []);
    } catch (err) {
      Alert.alert("Wishlist", err?.message || "Could not load wishlist.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadWishlist();
    }, [loadWishlist]),
  );

  const handleRemove = async (productId) => {
    try {
      await apiRequest("/wishlist/remove", {
        method: "POST",
        body: { productId },
      });
      setEntries((prev) => prev.filter((item) => item.product?._id !== productId));
    } catch (err) {
      Alert.alert("Wishlist", err?.message || "Could not remove item.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader title="Wishlist" showBack />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.product._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadWishlist();
              }}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={Heart}
              title="No saved products"
              description="Tap the heart icon on any product to save it here."
              actionLabel="Browse Products"
              onAction={() => router.push("/(tabs)/products")}
              colors={colors}
            />
          }
          renderItem={({ item, index }) => {
            const thumb = getThumb(item.product.images);
            return (
              <FadeSlideIn delay={Math.min(index * 40, 200)} offsetY={12}>
                <ScalePressable
                  onPress={() => router.push(`/product/${item.product._id}`)}
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {thumb ? (
                    <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" />
                  ) : (
                    <View
                      style={[styles.thumb, { backgroundColor: colors.surfaceElevated }]}
                    />
                  )}
                  <View style={styles.meta}>
                    <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                      {item.product.name}
                    </Text>
                    {typeof item.product.price === "number" ? (
                      <Text style={[styles.price, { color: colors.accent }]}>
                        {formatINR(item.product.price)}
                      </Text>
                    ) : null}
                  </View>
                  <Pressable
                    onPress={() => void handleRemove(item.product._id)}
                    style={[styles.trashBtn, { backgroundColor: colors.dangerSoft }]}
                    hitSlop={6}
                  >
                    <Trash2 size={16} color={colors.danger} />
                  </Pressable>
                </ScalePressable>
              </FadeSlideIn>
            );
          }}
        />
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
  thumb: { width: 68, height: 68, borderRadius: 14 },
  meta: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontWeight: "700" },
  price: { fontSize: 14.5, fontWeight: "800", fontVariant: ["tabular-nums"] },
  trashBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
});
