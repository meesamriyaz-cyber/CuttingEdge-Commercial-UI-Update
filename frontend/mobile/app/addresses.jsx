import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Check, MapPin, Pencil, Plus, Trash2 } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { BottomSheet } from "@/components/BottomSheet";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAppTheme } from "@/theme/colors";

export default function AddressesScreen() {
  const { colors } = useAppTheme();

  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);

  const [label, setLabel] = useState("Office");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Srinagar");
  const [stateName, setStateName] = useState("Jammu & Kashmir");
  const [pincode, setPincode] = useState("");
  const [phone, setPhone] = useState("");

  const loadAddresses = useCallback(async () => {
    try {
      const data = await apiRequest("/addresses");
      setAddresses(Array.isArray(data?.addresses) ? data.addresses : []);
    } catch (err) {
      Alert.alert("Addresses", err?.message || "Could not load addresses.");
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadAddresses();
    }, [loadAddresses]),
  );

  const openAddSheet = () => {
    setEditingId(null);
    setLabel("Office");
    setStreet("");
    setCity("Srinagar");
    setStateName("Jammu & Kashmir");
    setPincode("");
    setPhone("");
    setSheetOpen(true);
  };

  const openEditSheet = (addr) => {
    setEditingId(addr._id);
    setLabel(addr.label || "Office");
    setStreet(addr.street || "");
    setCity(addr.city || "");
    setStateName(addr.state || "");
    setPincode(String(addr.pincode || ""));
    setPhone(String(addr.phone || ""));
    setSheetOpen(true);
  };

  const handleSave = async () => {
    if (
      !label.trim() ||
      !street.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !pincode.trim() ||
      !phone.trim()
    ) {
      Alert.alert("Missing details", "Fill in all address fields.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        label: label.trim(),
        street: street.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        phone: phone.trim(),
      };

      if (editingId) {
        await apiRequest(`/addresses/${editingId}`, {
          method: "PUT",
          body: payload,
        });
      } else {
        await apiRequest("/addresses", {
          method: "POST",
          body: {
            ...payload,
            isDefault: addresses.length === 0,
          },
        });
      }

      setSheetOpen(false);
      setEditingId(null);
      await loadAddresses();
    } catch (err) {
      Alert.alert("Address", err?.message || "Could not save address.");
    } finally {
      setBusy(false);
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await apiRequest(`/addresses/${id}/default`, { method: "PATCH" });
      await loadAddresses();
    } catch (err) {
      Alert.alert("Address", err?.message || "Could not update default address.");
    }
  };

  const confirmDelete = (addr) => {
    Alert.alert(
      "Delete address",
      `Remove "${addr.label}" from your saved addresses?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void handleDelete(addr._id),
        },
      ],
    );
  };

  const handleDelete = async (id) => {
    try {
      const data = await apiRequest(`/addresses/${id}`, { method: "DELETE" });
      setAddresses(Array.isArray(data?.addresses) ? data.addresses : []);
    } catch (err) {
      Alert.alert("Address", err?.message || "Could not delete address.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Saved Addresses"
        showBack
        rightAction={
          <Pressable
            onPress={openAddSheet}
            style={[styles.iconBtn, { backgroundColor: colors.accentSoft }]}
            hitSlop={8}
            accessibilityLabel="Add address"
          >
            <Plus size={19} color={colors.accent} />
          </Pressable>
        }
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={MapPin}
              title="No saved addresses"
              description="Add a delivery address for faster checkout."
              actionLabel="Add address"
              onAction={openAddSheet}
              colors={colors}
            />
          }
          renderItem={({ item, index }) => (
            <FadeSlideIn delay={Math.min(index * 45, 200)} offsetY={12}>
              <View
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: item.isDefault ? colors.accent : colors.border,
                    borderWidth: item.isDefault ? 1.5 : StyleSheet.hairlineWidth,
                  },
                ]}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.label, { color: colors.text }]}>{item.label}</Text>
                  {item.isDefault ? (
                    <Text style={[styles.defaultTag, { color: colors.accent }]}>Default</Text>
                  ) : null}
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 13.5, lineHeight: 19 }}>
                  {item.street}, {item.city}, {item.state} — {item.pincode}
                </Text>
                <Text style={{ color: colors.muted, fontSize: 13, fontVariant: ["tabular-nums"] }}>
                  Phone: {item.phone}
                </Text>
                <View style={styles.cardActions}>
                  {!item.isDefault ? (
                    <Pressable
                      onPress={() => void handleSetDefault(item._id)}
                      style={styles.inlineBtn}
                      hitSlop={6}
                    >
                      <Check size={15} color={colors.accent} />
                      <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "700" }}>
                        Set default
                      </Text>
                    </Pressable>
                  ) : (
                    <View />
                  )}
                  <View style={styles.rightBtns}>
                    <Pressable
                      onPress={() => openEditSheet(item)}
                      style={[styles.actionBtn, { backgroundColor: colors.surfaceElevated }]}
                      hitSlop={6}
                      accessibilityLabel="Edit address"
                    >
                      <Pencil size={15} color={colors.text} />
                    </Pressable>
                    <Pressable
                      onPress={() => confirmDelete(item)}
                      style={[styles.actionBtn, { backgroundColor: colors.dangerSoft }]}
                      hitSlop={6}
                      accessibilityLabel="Delete address"
                    >
                      <Trash2 size={15} color={colors.danger} />
                    </Pressable>
                  </View>
                </View>
              </View>
            </FadeSlideIn>
          )}
        />
      )}

      <BottomSheet
        visible={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setEditingId(null);
        }}
        title={editingId ? "Edit Address" : "Add Delivery Address"}
        footer={
          <ScalePressable
            disabled={busy}
            onPress={() => void handleSave()}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                {editingId ? "Update Address" : "Save Address"}
              </Text>
            )}
          </ScalePressable>
        }
      >
        {[
          { placeholder: "Label (Home / Office)", value: label, set: setLabel },
          { placeholder: "Street / Building", value: street, set: setStreet },
          { placeholder: "City", value: city, set: setCity },
          { placeholder: "State", value: stateName, set: setStateName },
          {
            placeholder: "Pincode (e.g. 190001)",
            value: pincode,
            set: setPincode,
            keyboard: "number-pad",
          },
          {
            placeholder: "Phone number",
            value: phone,
            set: setPhone,
            keyboard: "phone-pad",
          },
        ].map((field) => (
          <TextInput
            key={field.placeholder}
            value={field.value}
            onChangeText={field.set}
            keyboardType={field.keyboard}
            placeholder={field.placeholder}
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
        ))}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 12, paddingBottom: 28 },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
  },
  card: {
    padding: 16,
    borderRadius: 18,
    gap: 6,
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 16, fontWeight: "700" },
  defaultTag: { fontSize: 12, fontWeight: "700" },
  cardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  inlineBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  rightBtns: { flexDirection: "row", alignItems: "center", gap: 8 },
  actionBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
});
