import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { X } from "lucide-react-native";
import { BrandLogo } from "@/components/BrandLogo";
import { BottomSheet } from "@/components/BottomSheet";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useAppTheme } from "@/theme/colors";

export default function LoginScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing fields", "Enter both email and password.");
      return;
    }

    setBusy(true);
    try {
      await login(email, password);
      router.back();
    } catch (err) {
      Alert.alert("Sign in failed", err?.message || "Invalid credentials");
    } finally {
      setBusy(false);
    }
  };

  const handleRequestReset = async () => {
    const trimmed = resetEmail.trim();
    if (!trimmed) {
      Alert.alert("Email required", "Enter your registered account email.");
      return;
    }

    setResetBusy(true);
    try {
      await apiRequest("/auth/password/request-password-reset", {
        method: "POST",
        skipAuth: true,
        body: { email: trimmed },
      });
      setForgotOpen(false);
      Alert.alert(
        "Reset link sent",
        "Check your email for the password reset link. You can also open the reset screen to paste the token directly.",
        [
          { text: "Close", style: "cancel" },
          { text: "Enter token", onPress: () => router.push("/reset-password") },
        ],
      );
    } catch (err) {
      Alert.alert(
        "Request failed",
        err?.message || "Could not send password reset email.",
      );
    } finally {
      setResetBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.root, { backgroundColor: colors.bg, paddingTop: insets.top + 12 }]}
    >
      <View style={styles.topRow}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.closeBtn, { backgroundColor: colors.surfaceElevated }]}
          hitSlop={8}
        >
          <X size={20} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}
      >
        <FadeSlideIn delay={0} offsetY={14} style={styles.hero}>
          <BrandLogo size={46} color={colors.accent} bg={colors.accentSoft} />
          <Text style={[styles.title, { color: colors.text }]}>Welcome back</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Sign in to access your orders, quotes, and GST invoices.
          </Text>
        </FadeSlideIn>

        <FadeSlideIn delay={80} offsetY={14} style={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
            />
          </View>

          <View style={styles.field}>
            <View style={styles.labelRow}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Password</Text>
              <Pressable
                onPress={() => {
                  setResetEmail(email.trim());
                  setForgotOpen(true);
                }}
                hitSlop={8}
              >
                <Text style={{ color: colors.accent, fontSize: 12.5, fontWeight: "700" }}>
                  Forgot password?
                </Text>
              </Pressable>
            </View>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Your password"
              placeholderTextColor={colors.muted}
              style={[
                styles.input,
                { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
              ]}
            />
          </View>

          <ScalePressable
            disabled={busy}
            onPress={() => void handleSubmit()}
            style={[styles.btn, { backgroundColor: colors.accent }]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.btnText, { color: colors.accentText }]}>Sign in</Text>
            )}
          </ScalePressable>

          <Pressable
            onPress={() => router.replace("/register")}
            style={styles.switchLink}
          >
            <Text style={{ color: colors.muted, fontSize: 13.5 }}>
              New here?{" "}
              <Text style={{ color: colors.accent, fontWeight: "700" }}>
                Create account
              </Text>
            </Text>
          </Pressable>
        </FadeSlideIn>
      </ScrollView>

      <BottomSheet
        visible={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password"
        subtitle="We'll email a one-time reset link to your account."
        footer={
          <ScalePressable
            disabled={resetBusy}
            onPress={() => void handleRequestReset()}
            style={[styles.btn, { backgroundColor: colors.accent, marginTop: 0 }]}
          >
            {resetBusy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.btnText, { color: colors.accentText }]}>
                Send reset link
              </Text>
            )}
          </ScalePressable>
        }
      >
        <View style={styles.field}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>Account email</Text>
          <TextInput
            value={resetEmail}
            onChangeText={setResetEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="you@example.com"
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
        </View>
        <Pressable
          onPress={() => {
            setForgotOpen(false);
            router.push("/reset-password");
          }}
          style={styles.switchLink}
        >
          <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "600" }}>
            Already have a reset token?
          </Text>
        </Pressable>
      </BottomSheet>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 16,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 22,
    gap: 28,
  },
  hero: { gap: 10 },
  title: { fontSize: 30, fontWeight: "800", letterSpacing: -0.6 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  form: { gap: 16 },
  field: { gap: 6 },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { fontSize: 13, fontWeight: "600" },
  input: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 15,
    minHeight: 50,
  },
  btn: {
    marginTop: 8,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 50,
  },
  btnText: { fontSize: 15, fontWeight: "700" },
  switchLink: {
    alignItems: "center",
    paddingVertical: 10,
  },
});
