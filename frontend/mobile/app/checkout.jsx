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
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CreditCard, FileText, MapPin } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { checkoutWithRazorpay, isNativeRazorpayAvailable } from "@/lib/razorpay";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useAppTheme } from "@/theme/colors";

export default function CheckoutScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { items, pricing, fetchCart, resetLocal } = useCartStore();

  const [addresses, setAddresses] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [paying, setPaying] = useState(false);

  const selectedAddress = addresses.find((a) => a._id === selectedId) || null;
  const razorpayReady = isNativeRazorpayAvailable();

  const loadData = useCallback(async () => {
    try {
      const [addrData] = await Promise.all([apiRequest("/addresses"), fetchCart()]);
      const list = Array.isArray(addrData?.addresses) ? addrData.addresses : [];
      setAddresses(list);
      const preferred = list.find((a) => a.isDefault) || list[0];
      setSelectedId((prev) => prev || preferred?._id || null);
    } catch (err) {
      Alert.alert("Checkout", err?.message || "Could not load checkout details.");
    } finally {
      setLoading(false);
    }
  }, [fetchCart]);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  useEffect(() => {
    if (!selectedAddress?.pincode) {
      setDelivery(null);
      return;
    }
    let cancelled = false;
    setCheckingDelivery(true);
    apiRequest("/delivery/check", {
      method: "POST",
      body: { pincode: selectedAddress.pincode, orderTotal: pricing.grandTotal },
      skipAuth: true,
    })
      .then((res) => {
        if (!cancelled) setDelivery(res);
      })
      .catch(() => {
        if (!cancelled) setDelivery(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingDelivery(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedAddress?.pincode, pricing.grandTotal]);

  const deliveryFee = delivery?.serviceable ? Number(delivery.deliveryCharge || 0) : 0;
  const payableTotal = pricing.grandTotal + deliveryFee;

  const handlePayRazorpay = async () => {
    if (!selectedAddress || !delivery?.serviceable) return;
    setPaying(true);
    try {
      const result = await checkoutWithRazorpay({
        pincode: selectedAddress.pincode,
        shippingAddress: {
          label: selectedAddress.label,
          street: selectedAddress.street,
          city: selectedAddress.city,
          state: selectedAddress.state,
          pincode: selectedAddress.pincode,
          phone: selectedAddress.phone,
        },
        userName: user?.name,
        userEmail: user?.email,
      });
      resetLocal();
      router.replace(`/orders/${result.orderId}`);
    } catch (err) {
      Alert.alert("Payment", err?.message || "Could not complete payment.");
    } finally {
      setPaying(false);
    }
  };

  const handlePlaceOrderDirect = async () => {
    if (!selectedAddress || !delivery?.serviceable) return;
    setPaying(true);
    try {
      const data = await apiRequest("/orders/place", {
        method: "POST",
        body: {
          pincode: selectedAddress.pincode,
          shippingAddress: {
            label: selectedAddress.label,
            street: selectedAddress.street,
            city: selectedAddress.city,
            state: selectedAddress.state,
            pincode: selectedAddress.pincode,
            phone: selectedAddress.phone,
          },
        },
      });
      resetLocal();
      router.replace(`/orders/${data.orderId}`);
    } catch (err) {
      Alert.alert("Order failed", err?.message || "Could not place order.");
    } finally {
      setPaying(false);
    }
  };

  const canPay = !paying && Boolean(delivery?.serviceable) && items.length > 0;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader title="Checkout" showBack />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.container}
          >
            <FadeSlideIn delay={0} offsetY={12}>
              <View
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={styles.row}>
                  <View style={styles.headingRow}>
                    <MapPin size={16} color={colors.accent} />
                    <Text style={[styles.heading, { color: colors.text }]}>Delivery Address</Text>
                  </View>
                  <Pressable onPress={() => router.push("/addresses")} hitSlop={8}>
                    <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "700" }}>
                      Manage
                    </Text>
                  </Pressable>
                </View>

                {addresses.length === 0 ? (
                  <ScalePressable
                    onPress={() => router.push("/addresses")}
                    style={[styles.secondaryBtn, { borderColor: colors.accent }]}
                  >
                    <Text style={{ color: colors.accent, fontWeight: "700" }}>
                      Add delivery address
                    </Text>
                  </ScalePressable>
                ) : (
                  addresses.map((addr) => {
                    const active = addr._id === selectedId;
                    return (
                      <Pressable
                        key={addr._id}
                        onPress={() => setSelectedId(addr._id)}
                        style={[
                          styles.addrOption,
                          {
                            borderColor: active ? colors.accent : colors.border,
                            borderWidth: active ? 1.5 : StyleSheet.hairlineWidth,
                            backgroundColor: active ? colors.accentSoft : "transparent",
                          },
                        ]}
                      >
                        <Text style={{ color: colors.text, fontWeight: "700", fontSize: 14 }}>
                          {addr.label}
                        </Text>
                        <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>
                          {addr.street}, {addr.city} — {addr.pincode}
                        </Text>
                        <Text style={{ color: colors.muted, fontSize: 12, fontVariant: ["tabular-nums"] }}>
                          {addr.phone}
                        </Text>
                      </Pressable>
                    );
                  })
                )}

                {checkingDelivery ? (
                  <Text style={{ color: colors.muted, fontSize: 12 }}>
                    Checking pincode serviceability...
                  </Text>
                ) : delivery ? (
                  <Text
                    style={{
                      fontSize: 12.5,
                      fontWeight: "600",
                      color: delivery.serviceable ? colors.success : colors.danger,
                    }}
                  >
                    {delivery.message}
                  </Text>
                ) : null}
              </View>
            </FadeSlideIn>

            <FadeSlideIn delay={80} offsetY={12}>
              <View
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <Text style={[styles.heading, { color: colors.text }]}>
                  Order Summary ({items.length} item{items.length === 1 ? "" : "s"})
                </Text>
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
                    GST (CGST 9% + SGST 9%)
                  </Text>
                  <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                    {formatINR(pricing.totalTax, { maximumFractionDigits: 2 })}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={[styles.summaryLabel, { color: colors.muted }]}>Delivery</Text>
                  <Text style={[styles.summaryVal, { color: colors.textSecondary }]}>
                    {deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}
                  </Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.row}>
                  <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>
                    Payable Total
                  </Text>
                  <Text
                    style={{
                      color: colors.text,
                      fontSize: 20,
                      fontWeight: "800",
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {formatINR(payableTotal, { maximumFractionDigits: 2 })}
                  </Text>
                </View>
              </View>
            </FadeSlideIn>
          </ScrollView>

          <View
            style={[
              styles.stickyBar,
              {
                backgroundColor: colors.surfaceGlass,
                borderTopColor: colors.border,
                paddingBottom: Math.max(insets.bottom, 14),
              },
            ]}
          >
            <ScalePressable
              disabled={!canPay}
              onPress={() => void handlePayRazorpay()}
              style={[
                styles.primaryBtn,
                {
                  backgroundColor: !canPay ? colors.surfaceElevated : colors.accent,
                },
              ]}
            >
              {paying ? (
                <ActivityIndicator color={colors.accentText} />
              ) : (
                <>
                  <CreditCard size={18} color={!canPay ? colors.muted : colors.accentText} />
                  <Text
                    style={[
                      styles.primaryBtnText,
                      { color: !canPay ? colors.muted : colors.accentText },
                    ]}
                  >
                    {razorpayReady ? "Pay with Razorpay (UPI / Card)" : "Pay with Razorpay"}
                  </Text>
                </>
              )}
            </ScalePressable>

            <ScalePressable
              disabled={!canPay}
              onPress={() => void handlePlaceOrderDirect()}
              style={[styles.secondaryBtn, { borderColor: colors.border }]}
            >
              <FileText size={16} color={colors.text} />
              <Text style={{ color: colors.text, fontWeight: "600", fontSize: 14 }}>
                Place Order (Invoice / Pay Later)
              </Text>
            </ScalePressable>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 160 },
  card: {
    padding: 18,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  headingRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  heading: { fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryLabel: { fontSize: 13 },
  summaryVal: { fontSize: 13, fontWeight: "600", fontVariant: ["tabular-nums"] },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 4 },
  addrOption: { borderRadius: 14, padding: 13, gap: 3 },
  stickyBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  primaryBtn: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  secondaryBtn: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
  },
});
