import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FileText, Wrench } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { BottomSheet } from "@/components/BottomSheet";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable, ShimmerBlock } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useAppTheme } from "@/theme/colors";

export default function ServiceDetailScreen() {
  const { slug } = useLocalSearchParams();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [requirementDetails, setRequirementDetails] = useState("");
  const [busy, setBusy] = useState(false);

  const loadService = useCallback(async () => {
    if (!slug) return;
    try {
      const data = await apiRequest(`/services/${slug}`, { skipAuth: true });
      setService(data);
    } catch (err) {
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
      setSheetOpen(false);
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
      setSheetOpen(false);
      Alert.alert("Enquiry submitted", "Track status and download your quote in Quotes & Enquiries.", [
        { text: "OK", style: "cancel" },
        { text: "View Quotes", onPress: () => router.push("/quotes") },
      ]);
    } catch (err) {
      Alert.alert("Enquiry failed", err?.message || "Could not submit enquiry.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <AppHeader title="Service" showBack />
        <View style={{ padding: 16, gap: 12 }}>
          <ShimmerBlock width="35%" height={12} colors={colors} />
          <ShimmerBlock width="78%" height={26} colors={colors} />
          <ShimmerBlock width="100%" height={120} borderRadius={18} colors={colors} />
        </View>
      </View>
    );
  }

  if (!service) {
    return (
      <View style={[styles.root, { backgroundColor: colors.bg }]}>
        <AppHeader title="Service" showBack />
        <EmptyState
          icon={Wrench}
          title="Service not found"
          actionLabel="Go back"
          onAction={() => router.back()}
          colors={colors}
        />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader title={service.category || "Service"} showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
      >
        <FadeSlideIn delay={0} offsetY={12} style={{ gap: 8 }}>
          {service.category ? (
            <Text style={[styles.category, { color: colors.amber }]}>{service.category}</Text>
          ) : null}
          <Text style={[styles.title, { color: colors.text }]}>{service.name}</Text>
          {service.rateLabel ? (
            <Text style={[styles.rate, { color: colors.accent }]}>{service.rateLabel}</Text>
          ) : null}
        </FadeSlideIn>

        {service.description ? (
          <FadeSlideIn delay={70} offsetY={12}>
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.heading, { color: colors.text }]}>Scope & Details</Text>
              <Text style={[styles.desc, { color: colors.textSecondary }]}>
                {service.description}
              </Text>
            </View>
          </FadeSlideIn>
        ) : null}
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
          onPress={() => {
            if (!user) {
              router.push("/login");
              return;
            }
            setSheetOpen(true);
          }}
          style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
        >
          <FileText size={18} color={colors.accentText} />
          <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
            {user ? "Request a Quote" : "Sign in to Request Quote"}
          </Text>
        </ScalePressable>
      </View>

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title="Request a Quote"
        subtitle={service.name}
        footer={
          <ScalePressable
            disabled={busy}
            onPress={() => void handleSubmit()}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            {busy ? (
              <ActivityIndicator color={colors.accentText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
                Submit Enquiry
              </Text>
            )}
          </ScalePressable>
        }
      >
        <Text style={{ color: colors.muted, fontSize: 13 }}>
          Tell us about your project, scope, timeline, or site details.
        </Text>
        <TextInput
          value={requirementDetails}
          onChangeText={setRequirementDetails}
          multiline
          numberOfLines={5}
          placeholder="Describe your requirements..."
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
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  container: { padding: 16, gap: 16, paddingBottom: 110 },
  category: { fontSize: 12, fontWeight: "700" },
  title: { fontSize: 28, fontWeight: "800", letterSpacing: -0.5 },
  rate: { fontSize: 15, fontWeight: "700" },
  card: {
    padding: 18,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  heading: { fontSize: 15, fontWeight: "700" },
  desc: { fontSize: 14, lineHeight: 22 },
  stickyBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  textarea: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    padding: 14,
    minHeight: 120,
    fontSize: 15,
    textAlignVertical: "top",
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
});
