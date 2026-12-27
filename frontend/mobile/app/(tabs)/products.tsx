import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { apiRequest } from "@/lib/api";
import { usePalette } from "@/theme/colors";

interface ProductItem {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  sku?: string;
  images?: Array<string | { url?: string; secure_url?: string }>;
}

interface PaginatedProducts {
  items: ProductItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

function getThumbUrl(item: ProductItem): string | null {
  const first = item.images?.[0];
  if (!first) return null;
  if (typeof first === "string") return first;
  return first.secure_url || first.url || null;
}

export default function ProductsScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();

  const [items, setItems] = useState<ProductItem[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(
    async (targetPage: number, queryText: string, append: boolean) => {
      try {
        setError(null);
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: "20",
        });
        if (queryText.trim()) params.set("search", queryText.trim());

        const data = await apiRequest(`/public/products?${params.toString()}`, {
          skipAuth: true,
        });

        const payload = data as PaginatedProducts | ProductItem[];
        if (Array.isArray(payload)) {
          setItems(append ? (prev) => [...prev, ...payload] : payload);
          setTotalPages(1);
        } else {
          setItems((prev) =>
            append ? [...prev, ...(payload.items || [])] : payload.items || [],
          );
          setTotalPages(payload.pagination?.pages || 1);
        }
        setPage(targetPage);
      } catch (err: any) {
        setError(err?.message || "Could not load products");
      } finally {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      void fetchProducts(1, search, false);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, fetchProducts]);

  const onRefresh = () => {
    setRefreshing(true);
    void fetchProducts(1, search, false);
  };

  const onEndReached = () => {
    if (loading || loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    void fetchProducts(page + 1, search, true);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={styles.searchWrap}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products, SKU, or category..."
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
        />
      </View>

      {loading && items.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: colors.muted }}>No products found.</Text>
            </View>
          }
          ListFooterComponent={
            loadingMore ? <ActivityIndicator style={{ marginVertical: 16 }} color={colors.accent} /> : null
          }
          renderItem={({ item }) => {
            const thumb = getThumbUrl(item);
            return (
              <Pressable
                onPress={() => router.push(`/product/${item._id}`)}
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
                  {item.category ? (
                    <Text style={[styles.category, { color: colors.amber }]}>
                      {item.category}
                    </Text>
                  ) : null}
                  <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                    {item.name}
                  </Text>
                  {item.sku ? (
                    <Text style={[styles.sku, { color: colors.muted }]}>SKU: {item.sku}</Text>
                  ) : null}
                </View>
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
  searchWrap: { padding: 16, paddingBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  list: { padding: 16, paddingTop: 8, gap: 12 },
  card: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 12,
    alignItems: "center",
  },
  thumb: { width: 72, height: 72, borderRadius: 8 },
  meta: { flex: 1, gap: 4 },
  category: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  name: { fontSize: 15, fontWeight: "600" },
  sku: { fontSize: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  errorText: { fontSize: 14, textAlign: "center" },
});
