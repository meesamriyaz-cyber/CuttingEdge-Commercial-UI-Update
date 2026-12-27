import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { CheckCircle2 } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { BrandLogo } from "@/components/BrandLogo";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAppTheme } from "@/theme/colors";

export default function ResetPasswordScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const params = useLocalSearchParams();
  const paramToken = Array.isArray(params.token) ? params.token[0] : params.token;

  const [token, setToken] = useState(paramToken || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (paramToken && !token) {
      setToken(String(paramToken));
    }
  }, [paramToken, token]);

  const handleSubmit = async () => {
    const trimmedToken = token.trim();
    if (!trimmedToken) {
      Alert.alert("Missing token", "Paste the reset token from your email link.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Weak password", "Use at least 6 characters for your new password.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Passwords do not match", "Confirm password must match the new password.");
      return;
    }

    setBusy(true);
    try {
      await apiRequest("/auth/password/reset-password", {
        method: "POST",
        skipAuth: true,
        body: { token: trimmedToken, newPassword },
      });
      setDone(true);
    } catch (err) {
      Alert.alert(
        "Reset failed",
        err?.message || "This reset link may be invalid or expired."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader title="Reset Password" showBack />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.container}
        >
          {done ? (
            <FadeSlideIn delay={0} offsetY={14} style={styles.doneCard}>
              <View style={[styles.doneIcon, { backgroundColor: colors.successSoft }]}>
                <CheckCircle2 size={32} color={colors.success} />
              </View>
              <Text style={[styles.title, { color: colors.text, textAlign: "center" }]}>
                Password updated
              </Text>
              <Text style={[styles.subtitle, { color: colors.muted, textAlign: "center" }]}>
                Your password has been reset successfully. You can now sign in with your
                new credentials.
              </Text>
              <ScalePressable
                onPress={() => router.replace("/login")}
                style={[styles.btn, { backgroundColor: colors.accent, width: "100%" }]}
              >
                <Text style={[styles.btnText, { color: colors.accentText }]}>
                  Go to sign in
                </Text>
              </ScalePressable>
            </FadeSlideIn>
          ) : (
            <>
              <FadeSlideIn delay={0} offsetY={14} style={styles.hero}>
                <BrandLogo size={44} color={colors.accent} bg={colors.accentSoft} />
                <Text style={[styles.title, { color: colors.text }]}>
                  Set a new password
                </Text>
                <Text style={[styles.subtitle, { color: colors.muted }]}>
                  Enter the token from your reset email and choose a new password for your
                  account.
                </Text>
              </FadeSlideIn>

              <FadeSlideIn delay={80} offsetY={14} style={styles.form}>
                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Reset token
                  </Text>
                  <TextInput
                    value={token}
                    onChangeText={setToken}
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholder="Paste reset token"
                    placeholderTextColor={colors.muted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    New password
                  </Text>
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    placeholder="Minimum 6 characters"
                    placeholderTextColor={colors.muted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                      },
                    ]}
                  />
                </View>

                <View style={styles.field}>
                  <Text style={[styles.label, { color: colors.textSecondary }]}>
                    Confirm password
                  </Text>
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    placeholder="Re-enter new password"
                    placeholderTextColor={colors.muted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                      },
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
                    <Text style={[styles.btnText, { color: colors.accentText }]}>
                      Reset password
                    </Text>
                  )}
                </ScalePressable>
              </FadeSlideIn>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 22,
    gap: 24,
  },
  hero: { gap: 10 },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  subtitle: { fontSize: 14, lineHeight: 20 },
  form: { gap: 16 },
  field: { gap: 6 },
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
  doneCard: {
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 8,
  },
  doneIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
});
