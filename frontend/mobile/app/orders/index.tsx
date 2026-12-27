import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { formatINR } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { usePalette } from "@/theme/colors";

interface OrderSummary {
  _id: string;
  status: string;
  paymentStatus: string;
  totalAmount?: number;
  pricing?: { grandTotal?: number };
  items?: Array<{ quantity: number }>;
  createdAt: string;
}

export default function OrdersScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();

  const [orders, setOrders] = useState<OrderSummary[]>([]);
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
      <Stack.Screen options={{ title: "My Orders" }} />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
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
            <View style={styles.center}>
              <Text style={{ color: colors.muted }}>No orders placed yet.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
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
                <Text
                  style={[
                    styles.status,
                    {
                      color:
                        item.paymentStatus === "PAID"
                          ? colors.success
                          : item.paymentStatus === "FAILED"
                            ? colors.danger
                            : colors.amber,
                    },
                  ]}
                >
                  {item.paymentStatus}
                </Text>
              </View>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                {new Date(item.createdAt).toLocaleDateString("en-IN")} · {item.status}
              </Text>
              <View style={styles.row}>
                <Text style={{ color: colors.muted, fontSize: 13 }}>
                  {item.items?.length || 0} item(s)
                </Text>
                <Text style={[styles.total, { color: colors.text }]}>
                  {formatINR(item.pricing?.grandTotal ?? item.totalAmount ?? 0)}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1, gap: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  id: { fontSize: 15, fontWeight: "700" },
  status: { fontSize: 12, fontWeight: "700" },
  total: { fontSize: 15, fontWeight: "700" },
});
