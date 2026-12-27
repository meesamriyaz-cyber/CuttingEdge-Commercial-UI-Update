import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { ChevronRight, FileText, Heart, MapPin, Package } from "lucide-react-native";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { usePalette } from "@/theme/colors";

export default function AccountScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();
  const { user, logout, deleteAccount } = useAuthStore();
  const resetLocalCart = useCartStore((s) => s.resetLocal);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [busy, setBusy] = useState(false);

  const handleDelete = async () => {
    if (!deletePassword) {
      Alert.alert("Password required", "Enter your password to confirm account deletion.");
      return;
    }

    setBusy(true);
    try {
      await deleteAccount(deletePassword);
      resetLocalCart();
      setDeletePassword("");
      setShowDeleteConfirm(false);
      Alert.alert("Account deleted", "Your account and personal data have been removed.");
    } catch (err: any) {
      Alert.alert("Could not delete account", err?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!user) {
    return (
      <View style={[styles.emptyWrap, { backgroundColor: colors.bg }]}>
        <Text style={[styles.title, { color: colors.text }]}>Sign in to continue</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Access your cart, orders, invoices, and quote PDFs securely.
        </Text>
        <Pressable
          onPress={() => router.push("/login")}
          style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>Sign in</Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/register")}
          style={[
            styles.secondaryBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
            Create private account
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
    >
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.name, { color: colors.text }]}>{user.name}</Text>
        <Text style={{ color: colors.muted }}>{user.email}</Text>
        <Text style={[styles.badge, { color: colors.amber }]}>
          {user.clientType === "PUBLIC"
            ? `Government · ${user.govtValidationStatus || "PENDING"}`
            : user.roles?.includes("admin")
              ? "Administrator"
              : "Private Client"}
        </Text>
      </View>

      <View
        style={[
          styles.menuCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {[
          ...(user.clientType === "PRIVATE"
            ? [
                { label: "My Orders", icon: Package, route: "/orders" as const },
                { label: "Saved Addresses", icon: MapPin, route: "/addresses" as const },
                { label: "Wishlist", icon: Heart, route: "/wishlist" as const },
              ]
            : []),
          { label: "Quotes & Enquiries", icon: FileText, route: "/quotes" as const },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <Pressable
              key={item.route}
              onPress={() => router.push(item.route)}
              style={[
                styles.menuRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
              ]}
            >
              <Icon size={18} color={colors.accent} />
              <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
              <ChevronRight size={18} color={colors.muted} />
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={() => {
          resetLocalCart();
          void logout();
        }}
        style={[
          styles.secondaryBtn,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Sign out</Text>
      </Pressable>

      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.dangerTitle, { color: colors.danger }]}>Delete Account</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          Permanently removes your personal details, saved addresses, and wishlist while preserving tax invoices as required by law.
        </Text>

        {!showDeleteConfirm ? (
          <Pressable
            onPress={() => setShowDeleteConfirm(true)}
            style={[styles.dangerBtn, { borderColor: colors.danger }]}
          >
            <Text style={[styles.dangerBtnText, { color: colors.danger }]}>
              Delete my account
            </Text>
          </Pressable>
        ) : (
          <View style={{ gap: 10 }}>
            <TextInput
              value={deletePassword}
              onChangeText={setDeletePassword}
              secureTextEntry
              placeholder="Confirm your password"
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
            <Pressable
              disabled={busy}
              onPress={() => void handleDelete()}
              style={[styles.primaryBtn, { backgroundColor: colors.danger }]}
            >
              {busy ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.primaryBtnText, { color: "#fff" }]}>
                  Confirm deletion
                </Text>
              )}
            </Pressable>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { flex: 1, padding: 24, justifyContent: "center", gap: 14 },
  container: { padding: 16, gap: 16 },
  title: { fontSize: 24, fontWeight: "700" },
  subtitle: { fontSize: 13, lineHeight: 19 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 8 },
  name: { fontSize: 18, fontWeight: "700" },
  badge: { fontSize: 12, fontWeight: "700", marginTop: 4 },
  primaryBtn: { paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  secondaryBtn: {
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  secondaryBtnText: { fontSize: 15, fontWeight: "600" },
  dangerTitle: { fontSize: 15, fontWeight: "700" },
  dangerBtn: {
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 4,
  },
  dangerBtnText: { fontSize: 14, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  menuCard: { borderRadius: 12, borderWidth: 1, overflow: "hidden" },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: "600" },
});
