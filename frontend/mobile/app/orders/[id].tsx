import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { formatINR } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { pollPaymentStatus } from "@/lib/razorpay";
import { usePalette } from "@/theme/colors";

interface OrderDetail {
  _id: string;
  status: string;
  paymentStatus: string;
  deliveryCharge?: number;
  pincode?: string;
  createdAt: string;
  razorpayPaymentId?: string;
  shippingAddress?: {
    label?: string;
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    phone?: string;
  };
  pricing?: {
    taxableAmount?: number;
    cgst?: number;
    sgst?: number;
    totalTax?: number;
    grandTotal?: number;
  };
  totalAmount?: number;
  items?: Array<{
    quantity: number;
    priceAtOrder: number;
    product?: { name?: string };
  }>;
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scheme = useColorScheme();
  const colors = usePalette(scheme);

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    try {
      const data = (await apiRequest(`/orders/${id}`)) as OrderDetail;
      setOrder(data);
    } catch (err: any) {
      Alert.alert("Order", err?.message || "Could not load order.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadOrder();
  }, [loadOrder]);

  const handleRefreshPayment = async () => {
    if (!id) return;
    setChecking(true);
    try {
      const res = await pollPaymentStatus(id, 1, 1000);
      await loadOrder();
      Alert.alert("Payment Status", `Current status: ${res.paymentStatus}`);
    } catch (err: any) {
      Alert.alert("Status Check", err?.message || "Could not check payment status.");
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Order" }} />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Order" }} />
        <Text style={{ color: colors.muted }}>Order not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: `Order #${order._id.slice(-8).toUpperCase()}` }} />

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.row}>
          <Text style={[styles.heading, { color: colors.text }]}>{order.status}</Text>
          <Text
            style={{
              fontWeight: "700",
              color:
                order.paymentStatus === "PAID"
                  ? colors.success
                  : order.paymentStatus === "FAILED"
                    ? colors.danger
                    : colors.amber,
            }}
          >
            {order.paymentStatus}
          </Text>
        </View>
        <Text style={{ color: colors.muted, fontSize: 12 }}>
          Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
        </Text>
        {order.razorpayPaymentId ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>
            Payment ID: {order.razorpayPaymentId}
          </Text>
        ) : null}
        {order.paymentStatus === "PENDING" ? (
          <Pressable
            disabled={checking}
            onPress={() => void handleRefreshPayment()}
            style={[styles.secondaryBtn, { borderColor: colors.accent, marginTop: 6 }]}
          >
            {checking ? (
              <ActivityIndicator color={colors.accent} />
            ) : (
              <Text style={{ color: colors.accent, fontWeight: "600" }}>
                Verify Payment Status
              </Text>
            )}
          </Pressable>
        ) : null}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.text }]}>Items</Text>
        {order.items?.map((item, idx) => (
          <View key={idx} style={styles.row}>
            <Text style={{ color: colors.text, flex: 1, fontSize: 13 }} numberOfLines={2}>
              {item.quantity}× {item.product?.name || "Product"}
            </Text>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: "600" }}>
              {formatINR(item.quantity * item.priceAtOrder)}
            </Text>
          </View>
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.heading, { color: colors.text }]}>GST Breakdown</Text>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Taxable Amount</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {formatINR(order.pricing?.taxableAmount || 0, { maximumFractionDigits: 2 })}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>CGST (9%)</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {formatINR(order.pricing?.cgst || 0, { maximumFractionDigits: 2 })}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>SGST (9%)</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {formatINR(order.pricing?.sgst || 0, { maximumFractionDigits: 2 })}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Delivery</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {order.deliveryCharge ? formatINR(order.deliveryCharge) : "Free"}
          </Text>
        </View>
        <View style={[styles.row, { marginTop: 4 }]}>
          <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>Grand Total</Text>
          <Text style={{ color: colors.text, fontWeight: "700", fontSize: 17 }}>
            {formatINR(order.pricing?.grandTotal ?? order.totalAmount ?? 0, {
              maximumFractionDigits: 2,
            })}
          </Text>
        </View>
      </View>

      {order.shippingAddress?.street ? (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.heading, { color: colors.text }]}>Shipping Address</Text>
          <Text style={{ color: colors.muted, fontSize: 13 }}>
            {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} — {order.shippingAddress.pincode}
          </Text>
          {order.shippingAddress.phone ? (
            <Text style={{ color: colors.muted, fontSize: 13 }}>
              Phone: {order.shippingAddress.phone}
            </Text>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 8 },
  heading: { fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  secondaryBtn: { paddingVertical: 11, borderRadius: 10, borderWidth: 1, alignItems: "center" },
});
