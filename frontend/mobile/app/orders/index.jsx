import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { ChevronRight, Package } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAppTheme } from "@/theme/colors";

export default function OrdersScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      const data = await apiRequest("/orders/my");
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadOrders();
    }, [loadOrders]),
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader title="My Orders" showBack />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadOrders();
              }}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon={Package}
              title="No orders yet"
              description="Orders you place will appear here with live payment and GST details."
              actionLabel="Browse Products"
              onAction={() => router.push("/(tabs)/products")}
              colors={colors}
            />
          }
          renderItem={({ item, index }) => {
            const statusColor =
              item.paymentStatus === "PAID"
                ? colors.success
                : item.paymentStatus === "FAILED"
                  ? colors.danger
                  : colors.amber;

            return (
              <FadeSlideIn delay={Math.min(index * 40, 200)} offsetY={12}>
                <ScalePressable
                  onPress={() => router.push(`/orders/${item._id}`)}
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.row}>
                    <Text style={[styles.id, { color: colors.text }]}>
                      #{item._id.slice(-8).toUpperCase()}
                    </Text>
                    <Text style={[styles.status, { color: statusColor }]}>
                      {item.paymentStatus}
                    </Text>
                  </View>
                  <Text style={{ color: colors.muted, fontSize: 12.5 }}>
                    {new Date(item.createdAt).toLocaleDateString("en-IN")} · {item.status}
                  </Text>
                  <View style={styles.row}>
                    <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                      {item.items?.length || 0} item(s)
                    </Text>
                    <View style={styles.totalRow}>
                      <Text style={[styles.total, { color: colors.text }]}>
                        {formatINR(item.pricing?.grandTotal ?? item.totalAmount ?? 0)}
                      </Text>
                      <ChevronRight size={16} color={colors.muted} />
                    </View>
                  </View>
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
    padding: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  totalRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  id: { fontSize: 15, fontWeight: "700", fontVariant: ["tabular-nums"] },
  status: { fontSize: 12, fontWeight: "700" },
  total: { fontSize: 16, fontWeight: "800", fontVariant: ["tabular-nums"] },
});
