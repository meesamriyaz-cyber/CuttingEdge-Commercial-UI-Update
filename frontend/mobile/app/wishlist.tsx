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
  useColorScheme,
} from "react-native";
import { Image } from "expo-image";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { usePalette } from "@/theme/colors";

interface WishlistEntry {
  product: {
    _id: string;
    name: string;
    price?: number;
    category?: string;
    images?: Array<string | { url?: string; secure_url?: string }>;
  };
}

function getThumb(images?: Array<string | { url?: string; secure_url?: string }>): string | null {
  const first = images?.[0];
  if (!first) return null;
  if (typeof first === "string") return first;
  return first.secure_url || first.url || null;
}

export default function WishlistScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();

  const [entries, setEntries] = useState<WishlistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadWishlist = useCallback(async () => {
    try {
      const data = await apiRequest("/wishlist");
      setEntries(Array.isArray(data?.wishlist) ? data.wishlist.filter((w: any) => w?.product) : []);
    } catch (err: any) {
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

  const handleRemove = async (productId: string) => {
    try {
      await apiRequest("/wishlist/remove", {
        method: "POST",
        body: { productId },
      });
      setEntries((prev) => prev.filter((item) => item.product?._id !== productId));
    } catch (err: any) {
      Alert.alert("Wishlist", err?.message || "Could not remove item.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: "Wishlist" }} />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.product._id}
          contentContainerStyle={styles.list}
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
            <View style={styles.center}>
              <Text style={{ color: colors.muted }}>No saved products yet.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const thumb = getThumb(item.product.images);
            return (
              <Pressable
                onPress={() => router.push(`/product/${item.product._id}`)}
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
                    {item.product.name}
                  </Text>
                  {typeof item.product.price === "number" ? (
                    <Text style={[styles.price, { color: colors.accent }]}>
                      {formatINR(item.product.price)}
                    </Text>
                  ) : null}
                </View>
                <Pressable onPress={() => void handleRemove(item.product._id)}>
                  <Trash2 size={18} color={colors.danger} />
                </Pressable>
              </Pressable>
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
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    alignItems: "center",
  },
  thumb: { width: 64, height: 64, borderRadius: 8 },
  meta: { flex: 1, gap: 4 },
  name: { fontSize: 14, fontWeight: "600" },
  price: { fontSize: 14, fontWeight: "700" },
});
