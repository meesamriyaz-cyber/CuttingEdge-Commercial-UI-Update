import { useCallback, useEffect, useState } from "react";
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
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { usePalette } from "@/theme/colors";

interface ServiceDetail {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category?: string;
  rateLabel?: string;
}

export default function ServiceDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [service, setService] = useState<ServiceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [requirementDetails, setRequirementDetails] = useState("");
  const [busy, setBusy] = useState(false);

  const loadService = useCallback(async () => {
    if (!slug) return;
    try {
      const data = (await apiRequest(`/services/${slug}`, { skipAuth: true })) as ServiceDetail;
      setService(data);
    } catch (err: any) {
      Alert.alert("Service", err?.message || "Could not load service.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadService();
  }, [loadService]);

  const handleSubmit = async () => {
    if (!service) return;
    if (!user) {
      router.push("/login");
      return;
    }
    if (!requirementDetails.trim()) {
      Alert.alert("Details required", "Describe what you need so we can prepare a quote.");
      return;
    }

    setBusy(true);
    try {
      await apiRequest("/services/enquiry", {
        method: "POST",
        body: {
          serviceId: service._id,
          requirementDetails: requirementDetails.trim(),
        },
      });
      setRequirementDetails("");
      Alert.alert("Enquiry submitted", "Track status and download your quote in Quotes & Enquiries.", [
        { text: "OK", style: "cancel" },
        { text: "View Quotes", onPress: () => router.push("/quotes") },
      ]);
    } catch (err: any) {
      Alert.alert("Enquiry failed", err?.message || "Could not submit enquiry.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Service" }} />
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!service) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Stack.Screen options={{ title: "Service" }} />
        <Text style={{ color: colors.muted }}>Service not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
    >
      <Stack.Screen options={{ title: service.name }} />

      {service.category ? (
        <Text style={[styles.category, { color: colors.amber }]}>{service.category}</Text>
      ) : null}
      <Text style={[styles.title, { color: colors.text }]}>{service.name}</Text>
      {service.rateLabel ? (
        <Text style={[styles.rate, { color: colors.accent }]}>{service.rateLabel}</Text>
      ) : null}
      {service.description ? (
        <Text style={[styles.desc, { color: colors.muted }]}>{service.description}</Text>
      ) : null}

      <View
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Text style={[styles.heading, { color: colors.text }]}>Request a Quote</Text>
        <TextInput
          value={requirementDetails}
          onChangeText={setRequirementDetails}
          multiline
          numberOfLines={5}
          placeholder="Tell us about your project, scope, timeline, or site details..."
          placeholderTextColor={colors.muted}
          style={[
            styles.textarea,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
        />
        <Pressable
          disabled={busy}
          onPress={() => void handleSubmit()}
          style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
        >
          {busy ? (
            <ActivityIndicator color={colors.accentText} />
          ) : (
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              {user ? "Submit Enquiry" : "Sign in to Request Quote"}
            </Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  category: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.7 },
  title: { fontSize: 24, fontWeight: "700" },
  rate: { fontSize: 14, fontWeight: "600" },
  desc: { fontSize: 14, lineHeight: 21 },
  card: { padding: 16, borderRadius: 12, borderWidth: 1, gap: 12, marginTop: 8 },
  heading: { fontSize: 16, fontWeight: "700" },
  textarea: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    minHeight: 110,
    fontSize: 14,
    textAlignVertical: "top",
  },
  primaryBtn: { paddingVertical: 14, borderRadius: 10, alignItems: "center" },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
});
