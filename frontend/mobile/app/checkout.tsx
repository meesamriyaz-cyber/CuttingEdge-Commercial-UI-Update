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
import { Stack, useFocusEffect, useRouter } from "expo-router";
import { formatINR } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { checkoutWithRazorpay, isNativeRazorpayAvailable } from "@/lib/razorpay";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { usePalette } from "@/theme/colors";

interface Address {
  _id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  isDefault: boolean;
}

interface DeliveryQuote {
  serviceable: boolean;
  distanceKm?: number;
  deliveryCharge?: number;
  message?: string;
}

export default function CheckoutScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { items, pricing, fetchCart, resetLocal } = useCartStore();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [delivery, setDelivery] = useState<DeliveryQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkingDelivery, setCheckingDelivery] = useState(false);
  const [paying, setPaying] = useState(false);

  const selectedAddress = addresses.find((a) => a._id === selectedId) || null;
  const razorpayReady = isNativeRazorpayAvailable();

  const loadData = useCallback(async () => {
    try {
      const [addrData] = await Promise.all([apiRequest("/addresses"), fetchCart()]);
      const list: Address[] = Array.isArray(addrData?.addresses) ? addrData.addresses : [];
      setAddresses(list);
      const preferred = list.find((a) => a.isDefault) || list[0];
      setSelectedId((prev) => prev || preferred?._id || null);
    } catch (err: any) {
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
        if (!cancelled) setDelivery(res as DeliveryQuote);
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
    } catch (err: any) {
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
    } catch (err: any) {
      Alert.alert("Order failed", err?.message || "Could not place order.");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Checkout" }} />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: "Checkout" }} />

      <View
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.row}>
          <Text style={[styles.heading, { color: colors.text }]}>Delivery Address</Text>
          <Pressable onPress={() => router.push("/addresses")}>
            <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "600" }}>Manage</Text>
          </Pressable>
        </View>

        {addresses.length === 0 ? (
          <Pressable
            onPress={() => router.push("/addresses")}
            style={[styles.secondaryBtn, { borderColor: colors.accent }]}
          >
            <Text style={{ color: colors.accent, fontWeight: "600" }}>Add delivery address</Text>
          </Pressable>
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
                    backgroundColor: active ? colors.surfaceElevated : "transparent",
                  },
                ]}
              >
                <Text style={{ color: colors.text, fontWeight: "700", fontSize: 14 }}>
                  {addr.label}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>
                  {addr.street}, {addr.city} — {addr.pincode}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>{addr.phone}</Text>
              </Pressable>
            );
          })
        )}

        {checkingDelivery ? (
          <Text style={{ color: colors.muted, fontSize: 12 }}>Checking pincode serviceability...</Text>
        ) : delivery ? (
          <Text
            style={{
              fontSize: 12,
              fontWeight: "600",
              color: delivery.serviceable ? colors.success : colors.danger,
            }}
          >
            {delivery.message}
          </Text>
        ) : null}
      </View>

      <View
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Text style={[styles.heading, { color: colors.text }]}>
          Order Summary ({items.length} item{items.length === 1 ? "" : "s"})
        </Text>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Taxable subtotal</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {formatINR(pricing.taxableAmount, { maximumFractionDigits: 2 })}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>GST (CGST 9% + SGST 9%)</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {formatINR(pricing.totalTax, { maximumFractionDigits: 2 })}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={{ color: colors.muted, fontSize: 13 }}>Delivery</Text>
          <Text style={{ color: colors.text, fontSize: 13 }}>
            {deliveryFee === 0 ? "Free" : formatINR(deliveryFee)}
          </Text>
        </View>
        <View style={[styles.row, { marginTop: 6 }]}>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: "700" }}>Payable Total</Text>
          <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>
            {formatINR(payableTotal, { maximumFractionDigits: 2 })}
          </Text>
        </View>
      </View>

      <Pressable
        disabled={paying || !delivery?.serviceable || items.length === 0}
        onPress={() => void handlePayRazorpay()}
        style={[
          styles.primaryBtn,
          {
            backgroundColor:
              !delivery?.serviceable || items.length === 0 ? colors.surfaceElevated : colors.accent,
          },
        ]}
      >
        {paying ? (
          <ActivityIndicator color={colors.accentText} />
        ) : (
          <Text
            style={[
              styles.primaryBtnText,
              {
                color:
                  !delivery?.serviceable || items.length === 0
                    ? colors.muted
                    : colors.accentText,
              },
            ]}
          >
            {razorpayReady ? "Pay with Razorpay (UPI / Card)" : "Pay with Razorpay (Dev Build)"}
          </Text>
        )}
      </Pressable>

      <Pressable
        disabled={paying || !delivery?.serviceable || items.length === 0}
        onPress={() => void handlePlaceOrderDirect()}
        style={[styles.secondaryBtn, { borderColor: colors.border }]}
      >
        <Text style={{ color: colors.text, fontWeight: "600" }}>
          Place Order (Invoice / Pay Later)
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 10 },
  heading: { fontSize: 15, fontWeight: "700" },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  addrOption: { borderWidth: 1, borderRadius: 10, padding: 12, gap: 2 },
  primaryBtn: { paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  secondaryBtn: { paddingVertical: 13, borderRadius: 10, borderWidth: 1, alignItems: "center" },
});
