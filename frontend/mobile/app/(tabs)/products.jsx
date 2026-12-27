import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Image } from "expo-image";
import {
  ChevronRight,
  Package,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { BottomSheet } from "@/components/BottomSheet";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable, ShimmerBlock } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAppTheme } from "@/theme/colors";

function getThumbUrl(item) {
  const first = item.images?.[0];
  if (!first) return null;
  if (typeof first === "string") return first;
  return first.secure_url || first.url || null;
}

const SORT_OPTIONS = [
  { key: "default", label: "Featured" },
  { key: "name_asc", label: "Name A–Z" },
  { key: "name_desc", label: "Name Z–A" },
  { key: "rating_desc", label: "Top Rated" },
];

export default function ProductsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const paramSearch = Array.isArray(params.search) ? params.search[0] : params.search;
  const paramCategory = Array.isArray(params.category) ? params.category[0] : params.category;

  const [items, setItems] = useState([]);
  const [serverCategories, setServerCategories] = useState([]);
  const [search, setSearch] = useState(paramSearch || "");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const [filterOpen, setFilterOpen] = useState(false);
  const [category, setCategory] = useState(paramCategory || "All");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    if (typeof paramSearch === "string") {
      setSearch(paramSearch);
    }
  }, [paramSearch]);

  useEffect(() => {
    if (typeof paramCategory === "string" && paramCategory) {
      setCategory(paramCategory);
    }
  }, [paramCategory]);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await apiRequest("/public/categories", { skipAuth: true });
      if (Array.isArray(data)) {
        setServerCategories(data);
      }
    } catch {
      // Fall back to categories extracted from loaded products
    }
  }, []);

  const fetchProducts = useCallback(
    async (targetPage, queryText, selectedCategory, append) => {
      try {
        setError(null);
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: "20",
        });
        if (queryText.trim()) params.set("search", queryText.trim());
        if (selectedCategory && selectedCategory !== "All") {
          params.set("category", selectedCategory);
        }

        const payload = await apiRequest(`/public/products?${params.toString()}`, {
          skipAuth: true,
        });

        if (Array.isArray(payload)) {
          setItems((prev) => (append ? [...prev, ...payload] : payload));
          setTotalPages(1);
          setTotalCount(payload.length);
        } else {
          const next = payload?.items || [];
          setItems((prev) => (append ? [...prev, ...next] : next));
          setTotalPages(payload?.pagination?.pages || 1);
          setTotalCount(payload?.pagination?.total ?? next.length);
        }
        setPage(targetPage);
      } catch (err) {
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
    void fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      void fetchProducts(1, search, category, false);
    }, 220);
    return () => clearTimeout(timer);
  }, [search, category, fetchProducts]);

  const categories = useMemo(() => {
    if (serverCategories.length > 0) {
      return [
        { name: "All", count: null },
        ...serverCategories.map((c) => ({ name: c.name, count: c.count })),
      ];
    }
    const found = new Set();
    items.forEach((item) => {
      if (item.category) found.add(item.category);
    });
    return [
      { name: "All", count: null },
      ...Array.from(found)
        .sort()
        .map((name) => ({ name, count: null })),
    ];
  }, [serverCategories, items]);

  const visibleItems = useMemo(() => {
    if (sortBy === "name_asc") {
      return [...items].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }
    if (sortBy === "name_desc") {
      return [...items].sort((a, b) => (b.name || "").localeCompare(a.name || ""));
    }
    if (sortBy === "rating_desc") {
      return [...items].sort(
        (a, b) => Number(b.rating?.average || 0) - Number(a.rating?.average || 0),
      );
    }
    return items;
  }, [items, sortBy]);

  const hasActiveFilter = category !== "All" || sortBy !== "default";

  const onRefresh = () => {
    setRefreshing(true);
    void fetchCategories();
    void fetchProducts(1, search, category, false);
  };

  const onEndReached = () => {
    if (loading || loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    void fetchProducts(page + 1, search, category, true);
  };

  const resetFilters = () => {
    setCategory("All");
    setSortBy("default");
    setSearch("");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Products"
        rightAction={
          <Pressable
            onPress={() => setFilterOpen(true)}
            hitSlop={8}
            style={[
              styles.filterBtn,
              {
                backgroundColor: hasActiveFilter
                  ? colors.accentSoft
                  : colors.surfaceElevated,
              },
            ]}
            accessibilityLabel="Filter and sort products"
          >
            <SlidersHorizontal
              size={18}
              color={hasActiveFilter ? colors.accent : colors.text}
            />
          </Pressable>
        }
      />

      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Search size={17} color={colors.muted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search products, SKU, category..."
            placeholderTextColor={colors.muted}
            style={[styles.input, { color: colors.text }]}
            returnKeyType="search"
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch("")} hitSlop={8}>
              <X size={16} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {categories.length > 2 ? (
        <View style={styles.catStripWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catStrip}
          >
            {categories.map((cat) => {
              const active = cat.name === category;
              return (
                <Pressable
                  key={cat.name}
                  onPress={() => setCategory(cat.name)}
                  style={[
                    styles.catTab,
                    {
                      backgroundColor: active
                        ? colors.accent
                        : colors.surfaceElevated,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catTabText,
                      { color: active ? colors.accentText : colors.textSecondary },
                    ]}
                  >
                    {cat.count ? `${cat.name} (${cat.count})` : cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {loading && items.length === 0 ? (
        <View style={styles.skeletonList}>
          {[0, 1, 2, 3, 4].map((idx) => (
            <View
              key={idx}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <ShimmerBlock width={76} height={76} borderRadius={14} colors={colors} />
              <View style={{ flex: 1, gap: 8 }}>
                <ShimmerBlock width="38%" height={12} colors={colors} />
                <ShimmerBlock width="86%" height={16} colors={colors} />
                <ShimmerBlock width="52%" height={12} colors={colors} />
              </View>
            </View>
          ))}
        </View>
      ) : error ? (
        <EmptyState
          icon={Package}
          title="Could not load catalogue"
          description={error}
          actionLabel="Try again"
          onAction={onRefresh}
          colors={colors}
        />
      ) : (
        <FlatList
          data={visibleItems}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.4}
          ListHeaderComponent={
            totalCount > 0 ? (
              <View style={styles.resultRow}>
                <Text style={[styles.resultCount, { color: colors.muted }]}>
                  {totalCount} product{totalCount === 1 ? "" : "s"}
                  {category !== "All" ? ` in ${category}` : ""}
                </Text>
                {hasActiveFilter ? (
                  <Pressable onPress={resetFilters} hitSlop={6}>
                    <Text style={{ color: colors.accent, fontSize: 12.5, fontWeight: "700" }}>
                      Clear
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null
          }
          ListEmptyComponent={
            <EmptyState
              icon={Package}
              title="No matching products"
              description="Try adjusting your search query or clearing active filters."
              actionLabel={hasActiveFilter || search ? "Reset filters" : null}
              onAction={resetFilters}
              colors={colors}
            />
          }
          ListFooterComponent={
            loadingMore ? (
              <ActivityIndicator style={{ marginVertical: 18 }} color={colors.accent} />
            ) : null
          }
          renderItem={({ item, index }) => {
            const thumb = getThumbUrl(item);
            const metaParts = [item.category, item.sku ? `SKU ${item.sku}` : null].filter(
              Boolean,
            );
            const avgRating = Number(item.rating?.average || 0);
            const reviewCount = Number(item.rating?.count || 0);
            return (
              <FadeSlideIn delay={Math.min(index * 30, 180)} offsetY={12}>
                <ScalePressable
                  onPress={() => router.push(`/product/${item._id}`)}
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {thumb ? (
                    <Image source={{ uri: thumb }} style={styles.thumb} contentFit="cover" />
                  ) : (
                    <View
                      style={[
                        styles.thumb,
                        styles.thumbPlaceholder,
                        { backgroundColor: colors.surfaceElevated },
                      ]}
                    >
                      <Package size={24} color={colors.muted} />
                    </View>
                  )}
                  <View style={styles.meta}>
                    <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                    {metaParts.length > 0 ? (
                      <Text style={[styles.metaLine, { color: colors.muted }]} numberOfLines={1}>
                        {metaParts.join(" · ")}
                      </Text>
                    ) : null}
                    {avgRating > 0 ? (
                      <View style={styles.ratingRow}>
                        <Star size={12} color={colors.amber} fill={colors.amber} />
                        <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
                          {avgRating.toFixed(1)}
                          {reviewCount > 0 ? ` (${reviewCount})` : ""}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <ChevronRight size={17} color={colors.muted} />
                </ScalePressable>
              </FadeSlideIn>
            );
          }}
        />
      )}

      <BottomSheet
        visible={filterOpen}
        onClose={() => setFilterOpen(false)}
        title="Filter & Sort"
        subtitle="Browse across all catalogue categories"
        footer={
          <View style={styles.sheetFooter}>
            <Pressable
              onPress={resetFilters}
              style={[styles.resetBtn, { backgroundColor: colors.surfaceElevated }]}
            >
              <Text style={[styles.resetText, { color: colors.text }]}>Reset</Text>
            </Pressable>
            <Pressable
              onPress={() => setFilterOpen(false)}
              style={[styles.applyBtn, { backgroundColor: colors.accent }]}
            >
              <Text style={[styles.applyText, { color: colors.accentText }]}>
                Show {totalCount || visibleItems.length} items
              </Text>
            </Pressable>
          </View>
        }
      >
        <View style={{ gap: 10 }}>
          <Text style={[styles.sheetLabel, { color: colors.muted }]}>Sort order</Text>
          <View style={styles.optionGrid}>
            {SORT_OPTIONS.map((opt) => {
              const active = sortBy === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => setSortBy(opt.key)}
                  style={[
                    styles.optionBtn,
                    {
                      backgroundColor: active
                        ? colors.accentSoft
                        : colors.surfaceElevated,
                      borderColor: active ? colors.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: active ? colors.accent : colors.textSecondary,
                    }}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text style={[styles.sheetLabel, { color: colors.muted }]}>Category</Text>
          <View style={styles.optionGrid}>
            {categories.map((cat) => {
              const active = category === cat.name;
              return (
                <Pressable
                  key={cat.name}
                  onPress={() => setCategory(cat.name)}
                  style={[
                    styles.optionBtn,
                    {
                      backgroundColor: active
                        ? colors.accentSoft
                        : colors.surfaceElevated,
                      borderColor: active ? colors.accent : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: active ? colors.accent : colors.textSecondary,
                    }}
                  >
                    {cat.count ? `${cat.name} (${cat.count})` : cat.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  searchRow: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  catStripWrap: {
    paddingTop: 6,
    paddingBottom: 4,
  },
  catStrip: {
    paddingHorizontal: 16,
    gap: 8,
  },
  catTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  catTabText: {
    fontSize: 12.5,
    fontWeight: "600",
  },
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 2,
    paddingBottom: 4,
  },
  resultCount: {
    fontSize: 12.5,
    fontWeight: "500",
    fontVariant: ["tabular-nums"],
  },
  skeletonList: {
    padding: 16,
    gap: 12,
  },
  list: {
    padding: 16,
    paddingTop: 8,
    gap: 12,
    paddingBottom: 28,
  },
  card: {
    flexDirection: "row",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: 12,
    gap: 14,
    alignItems: "center",
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: 14,
  },
  thumbPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  meta: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 20,
  },
  metaLine: {
    fontSize: 12,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  sheetLabel: {
    fontSize: 12,
    fontWeight: "600",
  },
  optionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  optionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  sheetFooter: {
    flexDirection: "row",
    gap: 10,
  },
  resetBtn: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  resetText: {
    fontSize: 14,
    fontWeight: "700",
  },
  applyBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  applyText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
