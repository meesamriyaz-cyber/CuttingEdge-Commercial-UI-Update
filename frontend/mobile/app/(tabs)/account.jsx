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
} from "react-native";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  FileText,
  Heart,
  LogOut,
  MapPin,
  Monitor,
  Moon,
  Package,
  ShieldCheck,
  Sun,
  Trash2,
  User,
} from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { BottomSheet } from "@/components/BottomSheet";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";
import { useAppTheme } from "@/theme/colors";

export default function AccountScreen() {
  const { colors, themeMode } = useAppTheme();
  const router = useRouter();
  const { user, logout, deleteAccount, setSession } = useAuthStore();
  const resetLocalCart = useCartStore((s) => s.resetLocal);
  const setThemeMode = useUIStore((s) => s.setThemeMode);

  const [deleteSheetOpen, setDeleteSheetOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [busy, setBusy] = useState(false);

  const [verifySheetOpen, setVerifySheetOpen] = useState(false);
  const [verifyCode, setVerifyCode] = useState("");
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [resendBusy, setResendBusy] = useState(false);

  const handleVerifyGovt = async () => {
    const trimmed = verifyCode.trim();
    if (!trimmed) {
      Alert.alert("Code required", "Enter the 6-digit code sent to your official email.");
      return;
    }
    setVerifyBusy(true);
    try {
      const data = await apiRequest("/auth/verify", {
        method: "POST",
        body: { code: trimmed },
      });
      if (data?.user) {
        await setSession({ user: data.user });
      }
      setVerifyCode("");
      setVerifySheetOpen(false);
      Alert.alert("Verified", "Your government account is now verified.");
    } catch (err) {
      Alert.alert("Verification failed", err?.message || "Invalid or expired code.");
    } finally {
      setVerifyBusy(false);
    }
  };

  const handleResendCode = async () => {
    setResendBusy(true);
    try {
      const data = await apiRequest("/auth/verify/resend", { method: "POST" });
      Alert.alert("Code sent", data?.message || "Verification code resent to your email.");
    } catch (err) {
      Alert.alert("Resend failed", err?.message || "Could not resend verification code.");
    } finally {
      setResendBusy(false);
    }
  };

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
      setDeleteSheetOpen(false);
      Alert.alert("Account deleted", "Your account and personal data have been removed.");
    } catch (err) {
      Alert.alert("Could not delete account", err?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const themeOptions = [
    { key: "light", label: "Light", icon: Sun },
    { key: "dark", label: "Dark", icon: Moon },
    { key: "system", label: "Auto", icon: Monitor },
  ];

  const initials = user?.name
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("")
    : "CE";

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader title="Account" />

      {!user ? (
        <ScrollView contentContainerStyle={styles.guestWrap}>
          <EmptyState
            icon={User}
            title="Sign in to continue"
            description="Access your orders, GST invoices, saved addresses, and formal quote PDFs."
            actionLabel="Sign in"
            onAction={() => router.push("/login")}
            colors={colors}
          />
          <ScalePressable
            onPress={() => router.push("/register")}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
              Create private account
            </Text>
          </ScalePressable>

          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 12 },
            ]}
          >
            <Text style={[styles.cardLabel, { color: colors.muted }]}>Appearance</Text>
            <View
              style={[
                styles.themeSwitch,
                { backgroundColor: colors.surfaceElevated },
              ]}
            >
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = themeMode === opt.key;
                return (
                  <Pressable
                    key={opt.key}
                    onPress={() => void setThemeMode(opt.key)}
                    style={[
                      styles.themeOption,
                      active && { backgroundColor: colors.surface },
                    ]}
                  >
                    <Icon size={15} color={active ? colors.accent : colors.muted} />
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "600",
                        color: active ? colors.text : colors.muted,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
        >
          <FadeSlideIn delay={0} offsetY={12}>
            <View
              style={[
                styles.profileCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.avatar, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.avatarText, { color: colors.accent }]}>{initials}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={[styles.email, { color: colors.muted }]} numberOfLines={1}>
                  {user.email}
                </Text>
                <Text style={[styles.roleText, { color: colors.amber }]}>
                  {user.clientType === "PUBLIC"
                    ? `Government · ${user.govtValidationStatus || "PENDING"}`
                    : user.roles?.includes("admin")
                      ? "Administrator"
                      : "Private Client"}
                </Text>
              </View>
            </View>
          </FadeSlideIn>

          {user.clientType === "PUBLIC" && user.govtValidationStatus === "PENDING" ? (
            <FadeSlideIn delay={40} offsetY={12}>
              <Pressable
                onPress={() => setVerifySheetOpen(true)}
                style={[
                  styles.verifyCard,
                  { backgroundColor: colors.amberSoft, borderColor: colors.amber },
                ]}
              >
                <View style={[styles.rowIconWrap, { backgroundColor: colors.surface }]}>
                  <ShieldCheck size={18} color={colors.amber} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: "700" }}>
                    Verify official email
                  </Text>
                  <Text style={{ color: colors.textSecondary, fontSize: 12.5 }}>
                    Enter your 6-digit code to unlock procurement enquiries.
                  </Text>
                </View>
                <ChevronRight size={17} color={colors.amber} />
              </Pressable>
            </FadeSlideIn>
          ) : null}

          <FadeSlideIn delay={70} offsetY={12}>
            <View
              style={[
                styles.menuCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {[
                ...(user.clientType === "PRIVATE"
                  ? [
                      { label: "My Orders", icon: Package, route: "/orders" },
                      { label: "Saved Addresses", icon: MapPin, route: "/addresses" },
                      { label: "Wishlist", icon: Heart, route: "/wishlist" },
                    ]
                  : []),
                { label: "Quotes & Enquiries", icon: FileText, route: "/quotes" },
              ].map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Pressable
                    key={item.route}
                    onPress={() => router.push(item.route)}
                    style={({ pressed }) => [
                      styles.menuRow,
                      idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                      pressed && { backgroundColor: colors.surfaceElevated },
                    ]}
                  >
                    <View
                      style={[
                        styles.rowIconWrap,
                        { backgroundColor: colors.accentSoft },
                      ]}
                    >
                      <Icon size={17} color={colors.accent} />
                    </View>
                    <Text style={[styles.menuLabel, { color: colors.text }]}>
                      {item.label}
                    </Text>
                    <ChevronRight size={17} color={colors.muted} />
                  </Pressable>
                );
              })}
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={130} offsetY={12}>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.cardLabel, { color: colors.muted }]}>Appearance</Text>
              <View
                style={[
                  styles.themeSwitch,
                  { backgroundColor: colors.surfaceElevated },
                ]}
              >
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = themeMode === opt.key;
                  return (
                    <Pressable
                      key={opt.key}
                      onPress={() => void setThemeMode(opt.key)}
                      style={[
                        styles.themeOption,
                        active && { backgroundColor: colors.surface },
                      ]}
                    >
                      <Icon size={15} color={active ? colors.accent : colors.muted} />
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "600",
                          color: active ? colors.text : colors.muted,
                        }}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </FadeSlideIn>

          <FadeSlideIn delay={190} offsetY={12} style={{ gap: 10 }}>
            <ScalePressable
              onPress={() => {
                resetLocalCart();
                void logout();
              }}
              style={[
                styles.actionRowBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <LogOut size={17} color={colors.text} />
              <Text style={[styles.actionRowText, { color: colors.text }]}>Sign out</Text>
            </ScalePressable>

            <ScalePressable
              onPress={() => setDeleteSheetOpen(true)}
              style={[
                styles.actionRowBtn,
                { backgroundColor: colors.dangerSoft, borderColor: "transparent" },
              ]}
            >
              <Trash2 size={17} color={colors.danger} />
              <Text style={[styles.actionRowText, { color: colors.danger }]}>
                Delete my account
              </Text>
            </ScalePressable>
          </FadeSlideIn>
        </ScrollView>
      )}

      <BottomSheet
        visible={deleteSheetOpen}
        onClose={() => {
          setDeleteSheetOpen(false);
          setDeletePassword("");
        }}
        title="Delete Account"
        subtitle="Personal data, addresses, and wishlist will be permanently removed."
        footer={
          <ScalePressable
            disabled={busy}
            onPress={() => void handleDelete()}
            style={[styles.dangerSubmitBtn, { backgroundColor: colors.danger }]}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={{ color: "#FFFFFF", fontSize: 15, fontWeight: "700" }}>
                Confirm deletion
              </Text>
            )}
          </ScalePressable>
        }
      >
        <Text style={{ color: colors.muted, fontSize: 13.5, lineHeight: 20 }}>
          Tax invoices are preserved as required by law. Enter your password below to confirm.
        </Text>
        <TextInput
          value={deletePassword}
          onChangeText={setDeletePassword}
          secureTextEntry
          placeholder="Enter your password"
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
      </BottomSheet>

      <BottomSheet
        visible={verifySheetOpen}
        onClose={() => setVerifySheetOpen(false)}
        title="Verify Government Email"
        subtitle={
          user?.officialEmail
            ? `Code sent to ${user.officialEmail}`
            : "Enter the 6-digit code from your official email."
        }
        footer={
          <ScalePressable
            disabled={verifyBusy}
            onPress={() => void handleVerifyGovt()}
            style={[styles.dangerSubmitBtn, { backgroundColor: colors.accent }]}
          >
            {verifyBusy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={{ color: colors.accentText, fontSize: 15, fontWeight: "700" }}>
                Verify Account
              </Text>
            )}
          </ScalePressable>
        }
      >
        <TextInput
          value={verifyCode}
          onChangeText={setVerifyCode}
          keyboardType="number-pad"
          maxLength={6}
          placeholder="6-digit verification code"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              color: colors.text,
              letterSpacing: 4,
              fontSize: 18,
              fontWeight: "700",
              textAlign: "center",
            },
          ]}
        />
        <Pressable
          disabled={resendBusy}
          onPress={() => void handleResendCode()}
          style={{ alignItems: "center", paddingVertical: 8 }}
        >
          <Text style={{ color: colors.accent, fontSize: 13.5, fontWeight: "700" }}>
            {resendBusy ? "Sending..." : "Resend verification code"}
          </Text>
        </Pressable>
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  guestWrap: { padding: 16, paddingBottom: 32 },
  container: { padding: 16, gap: 16, paddingBottom: 32 },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 20,
    fontWeight: "800",
  },
  name: { fontSize: 18, fontWeight: "700" },
  email: { fontSize: 13 },
  roleText: { fontSize: 12, fontWeight: "700", marginTop: 2 },
  card: {
    padding: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  cardLabel: { fontSize: 12, fontWeight: "600" },
  themeSwitch: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 14,
    gap: 4,
  },
  themeOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  menuCard: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 58,
  },
  rowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: "600" },
  secondaryBtn: {
    marginHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    minHeight: 48,
    justifyContent: "center",
  },
  secondaryBtnText: { fontSize: 15, fontWeight: "600" },
  actionRowBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 50,
  },
  actionRowText: { fontSize: 15, fontWeight: "700" },
  dangerSubmitBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  verifyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
  },
});
