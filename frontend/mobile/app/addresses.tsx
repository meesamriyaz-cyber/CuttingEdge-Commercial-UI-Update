import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { Stack, useFocusEffect } from "expo-router";
import { Check, Trash2 } from "lucide-react-native";
import { apiRequest } from "@/lib/api";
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

export default function AddressesScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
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
    } catch (err: any) {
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

  const handleAdd = async () => {
    if (!label.trim() || !street.trim() || !city.trim() || !stateName.trim() || !pincode.trim() || !phone.trim()) {
      Alert.alert("Missing details", "Fill in all address fields.");
      return;
    }

    setBusy(true);
    try {
      await apiRequest("/addresses", {
        method: "POST",
        body: {
          label: label.trim(),
          street: street.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
          phone: phone.trim(),
          isDefault: addresses.length === 0,
        },
      });
      setStreet("");
      setPincode("");
      setPhone("");
      setShowForm(false);
      await loadAddresses();
    } catch (err: any) {
      Alert.alert("Address", err?.message || "Could not save address.");
    } finally {
      setBusy(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      await apiRequest(`/addresses/${id}/default`, { method: "PATCH" });
      await loadAddresses();
    } catch (err: any) {
      Alert.alert("Address", err?.message || "Could not update default address.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const data = await apiRequest(`/addresses/${id}`, { method: "DELETE" });
      setAddresses(Array.isArray(data?.addresses) ? data.addresses : []);
    } catch (err: any) {
      Alert.alert("Address", err?.message || "Could not delete address.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: "Saved Addresses" }} />

      {showForm ? (
        <ScrollView contentContainerStyle={styles.form}>
          <Text style={[styles.heading, { color: colors.text }]}>Add delivery address</Text>
          {[
            { placeholder: "Label (Home / Office)", value: label, set: setLabel },
            { placeholder: "Street / Building", value: street, set: setStreet },
            { placeholder: "City", value: city, set: setCity },
            { placeholder: "State", value: stateName, set: setStateName },
            { placeholder: "Pincode (e.g. 190001)", value: pincode, set: setPincode, keyboard: "number-pad" as const },
            { placeholder: "Phone number", value: phone, set: setPhone, keyboard: "phone-pad" as const },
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
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
            />
          ))}
          <Pressable
            disabled={busy}
            onPress={() => void handleAdd()}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                Save Address
              </Text>
            )}
          </Pressable>
          <Pressable
            onPress={() => setShowForm(false)}
            style={[styles.secondaryBtn, { borderColor: colors.border }]}
          >
            <Text style={{ color: colors.text, fontWeight: "600" }}>Cancel</Text>
          </Pressable>
        </ScrollView>
      ) : loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={addresses}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          ListFooterComponent={
            <Pressable
              onPress={() => setShowForm(true)}
              style={[styles.primaryBtn, { backgroundColor: colors.accent, marginTop: 8 }]}
            >
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                Add New Address
              </Text>
            </Pressable>
          }
          ListEmptyComponent={
            <View style={{ paddingVertical: 40, alignItems: "center" }}>
              <Text style={{ color: colors.muted }}>No saved addresses yet.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: item.isDefault ? colors.accent : colors.border,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.label, { color: colors.text }]}>{item.label}</Text>
                {item.isDefault ? (
                  <Text style={[styles.defaultTag, { color: colors.accent }]}>DEFAULT</Text>
                ) : null}
              </View>
              <Text style={{ color: colors.muted, fontSize: 13 }}>
                {item.street}, {item.city}, {item.state} — {item.pincode}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 13 }}>Phone: {item.phone}</Text>
              <View style={styles.cardActions}>
                {!item.isDefault ? (
                  <Pressable
                    onPress={() => void handleSetDefault(item._id)}
                    style={styles.inlineBtn}
                  >
                    <Check size={15} color={colors.accent} />
                    <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "600" }}>
                      Set default
                    </Text>
                  </Pressable>
                ) : (
                  <View />
                )}
                <Pressable onPress={() => void handleDelete(item._id)}>
                  <Trash2 size={17} color={colors.danger} />
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  list: { padding: 16, gap: 12 },
  form: { padding: 16, gap: 12 },
  heading: { fontSize: 18, fontWeight: "700", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  card: { padding: 14, borderRadius: 12, borderWidth: 1, gap: 6 },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 15, fontWeight: "700" },
  defaultTag: { fontSize: 11, fontWeight: "700", letterSpacing: 0.6 },
  cardActions: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 6 },
  inlineBtn: { flexDirection: "row", alignItems: "center", gap: 6 },
  primaryBtn: { paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  secondaryBtn: { paddingVertical: 13, borderRadius: 10, borderWidth: 1, alignItems: "center" },
});
