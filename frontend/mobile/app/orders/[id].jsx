import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, ChevronRight, Package, RefreshCw } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { pollPaymentStatus } from "@/lib/razorpay";
import { useAppTheme } from "@/theme/colors";

const ORDER_STEPS = ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED"];

const STEP_LABELS = {
  PLACED: "Placed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
};

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const { colors } = useAppTheme();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    try {
      const data = await apiRequest(`/orders/${id}`);
      setOrder(data);
    } catch (err) {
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
    } catch (err) {
      Alert.alert("Status Check", err?.message || "Could not check payment status.");
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <AppHeader title="Order Details" showBack />
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      </View>
    );
  }

  if (!order) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <AppHeader title="Order Details" showBack />
        <EmptyState
          icon={Package}
          title="Order not found"
          actionLabel="Go back"
          onAction={() => router.back()}
          colors={colors}
        />
      </View>
    );
  }

  const statusColor =
    order.paymentStatus === "PAID"
      ? colors.success
      : order.paymentStatus === "FAILED"
        ? colors.danger
        : colors.amber;

  const isCancelled = order.status === "CANCELLED";
  const currentStepIdx = ORDER_STEPS.indexOf(order.status);

  const hasAddressString =
    typeof order.shippingAddress === "string" && order.shippingAddress.trim().length > 0;
  const hasAddressObj =
    order.shippingAddress &&
    typeof order.shippingAddress === "object" &&
    Boolean(order.shippingAddress.street);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader title={`Order #${order._id.slice(-8).toUpperCase()}`} showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <FadeSlideIn delay={0} offsetY={12}>
          <View
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={styles.row}>
              <Text style={[styles.heading, { color: isCancelled ? colors.danger : colors.text }]}>
                {order.status}
              </Text>
              <Text style={{ fontWeight: "700", fontSize: 13, color: statusColor }}>
                {order.paymentStatus}
              </Text>
            </View>
            <Text style={{ color: colors.muted, fontSize: 12.5 }}>
              Placed on {new Date(order.createdAt).toLocaleString("en-IN")}
            </Text>

            {!isCancelled && currentStepIdx >= 0 ? (
              <View style={styles.stepper}>
                {ORDER_STEPS.map((step, idx) => {
                  const completed = idx <= currentStepIdx;
                  return (
                    <View key={step} style={styles.stepItem}>
                      <View style={styles.stepDotRow}>
                        <View
                          style={[
                            styles.stepLine,
                            {
                              backgroundColor:
                                idx === 0
                                  ? "transparent"
                                  : idx <= currentStepIdx
                                    ? colors.accent
                                    : colors.borderStrong,
                            },
                          ]}
                        />
                        <View
                          style={[
                            styles.stepDot,
                            {
                              backgroundColor: completed
                                ? colors.accent
                                : colors.surfaceElevated,
                              borderColor: completed ? colors.accent : colors.borderStrong,
                            },
                          ]}
                        >
                          {completed ? <Check size={11} color={colors.accentText} /> : null}
                        </View>
                        <View
                          style={[
                            styles.stepLine,
                            {
                              backgroundColor:
                                idx === ORDER_STEPS.length - 1
                                  ? "transparent"
                                  : idx < currentStepIdx
                                    ? colors.accent
                                    : colors.borderStrong,
                            },
                          ]}
                        />
                      </View>
                      <Text
                        style={[
                          styles.stepText,
                          {
                            color: completed ? colors.text : colors.muted,
                            fontWeight: idx === currentStepIdx ? "700" : "500",
                          },
                        ]}
                      >
                        {STEP_LABELS[step]}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {order.razorpayPaymentId ? (
              <Text style={{ color: colors.muted, fontSize: 12, fontVariant: ["tabular-nums"] }}>
                Payment ID: {order.razorpayPaymentId}
              </Text>
            ) : null}
            {order.paymentStatus === "PENDING" ? (
              <ScalePressable
                disabled={checking}
                onPress={() => void handleRefreshPayment()}
                style={[styles.verifyBtn, { backgroundColor: colors.accentSoft }]}
              >
                {checking ? (
                  <ActivityIndicator color={colors.accent} />
                ) : (
                  <>
                    <RefreshCw size={15} color={colors.accent} />
                    <Text style={{ color: colors.accent, fontWeight: "700", fontSize: 13.5 }}>
                      Verify Payment Status
                    </Text>
                  </>
                )}
              </ScalePressable>
            ) : null}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={60} offsetY={12}>
          <View
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.heading, { color: colors.text }]}>Items</Text>
            {order.items?.map((item, idx) => {
              const productId = item.product?._id || (typeof item.product === "string" ? item.product : null);
              return (
                <Pressable
                  key={idx}
                  disabled={!productId}
                  onPress={() => productId && router.push(`/product/${productId}`)}
                  style={[
                    styles.itemRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      paddingTop: 10,
                    },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 13.5 }} numberOfLines={2}>
                      {item.quantity}× {item.product?.name || "Product"}
                    </Text>
                    {order.status === "DELIVERED" && productId ? (
                      <Text style={{ color: colors.accent, fontSize: 12, fontWeight: "600" }}>
                        Tap to view or write review
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 13.5,
                      fontWeight: "700",
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {formatINR(item.quantity * item.priceAtOrder)}
                  </Text>
                  {productId ? <ChevronRight size={15} color={colors.muted} /> : null}
                </Pressable>
              );
            })}
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={120} offsetY={12}>
          <View
            style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.heading, { color: colors.text }]}>GST Breakdown</Text>
            <View style={styles.row}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Taxable Amount</Text>
              <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                {formatINR(order.pricing?.taxableAmount || 0, { maximumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>CGST (9%)</Text>
              <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                {formatINR(order.pricing?.cgst || 0, { maximumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>SGST (9%)</Text>
              <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                {formatINR(order.pricing?.sgst || 0, { maximumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>Delivery</Text>
              <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                {order.deliveryCharge ? formatINR(order.deliveryCharge) : "Free"}
              </Text>
            </View>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <View style={styles.row}>
              <Text style={{ color: colors.text, fontWeight: "700", fontSize: 15 }}>
                Grand Total
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontWeight: "800",
                  fontSize: 19,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {formatINR(order.pricing?.grandTotal ?? order.totalAmount ?? 0, {
                  maximumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>
        </FadeSlideIn>

        {hasAddressString || hasAddressObj ? (
          <FadeSlideIn delay={180} offsetY={12}>
            <View
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.heading, { color: colors.text }]}>Shipping Address</Text>
              {hasAddressString ? (
                <Text style={{ color: colors.textSecondary, fontSize: 13.5, lineHeight: 20 }}>
                  {order.shippingAddress}
                  {order.pincode ? ` — ${order.pincode}` : ""}
                </Text>
              ) : (
                <>
                  <Text style={{ color: colors.textSecondary, fontSize: 13.5, lineHeight: 20 }}>
                    {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                    {order.shippingAddress.state} — {order.shippingAddress.pincode}
                  </Text>
                  {order.shippingAddress.phone ? (
                    <Text style={{ color: colors.muted, fontSize: 13, fontVariant: ["tabular-nums"] }}>
                      Phone: {order.shippingAddress.phone}
                    </Text>
                  ) : null}
                </>
              )}
            </View>
          </FadeSlideIn>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  card: {
    padding: 18,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  heading: { fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  stepper: {
    flexDirection: "row",
    paddingVertical: 8,
  },
  stepItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  stepDotRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
  },
  stepLine: {
    flex: 1,
    height: 2,
  },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  stepText: {
    fontSize: 11,
    textAlign: "center",
  },
  summaryLabel: { fontSize: 13 },
  summaryVal: { fontSize: 13, fontWeight: "600", fontVariant: ["tabular-nums"] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 4 },
  verifyBtn: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    minHeight: 44,
  },
});
