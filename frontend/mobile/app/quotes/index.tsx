import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { Stack, useFocusEffect } from "expo-router";
import { FileDown } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { apiRequest } from "@/lib/api";
import { downloadAndSharePdf } from "@/lib/pdf";
import { useAuthStore } from "@/store/authStore";
import { usePalette } from "@/theme/colors";

type TabKey = "serviceQuotes" | "serviceEnquiries" | "govtQuotes";

export default function QuotesScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const user = useAuthStore((s) => s.user);
  const isGovtVerified =
    user?.clientType === "PUBLIC" && user?.govtValidationStatus === "VERIFIED";

  const [activeTab, setActiveTab] = useState<TabKey>(
    isGovtVerified ? "govtQuotes" : "serviceQuotes",
  );
  const [serviceQuotes, setServiceQuotes] = useState<any[]>([]);
  const [serviceEnquiries, setServiceEnquiries] = useState<any[]>([]);
  const [govtQuotes, setGovtQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const tasks: Promise<any>[] = [
        apiRequest("/services/quote/my").catch(() => []),
        apiRequest("/services/enquiry/my").catch(() => []),
      ];
      if (isGovtVerified) {
        tasks.push(apiRequest("/govt/quotes/my").catch(() => []));
      }

      const [sq, se, gq] = await Promise.all(tasks);
      setServiceQuotes(Array.isArray(sq) ? sq : []);
      setServiceEnquiries(Array.isArray(se) ? se : []);
      setGovtQuotes(Array.isArray(gq) ? gq : []);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isGovtVerified]);

  useFocusEffect(
    useCallback(() => {
      void loadAll();
    }, [loadAll]),
  );

  const handleDownloadPdf = async (path: string, filename: string, id: string) => {
    setBusyId(id);
    try {
      await downloadAndSharePdf(path, filename);
    } catch (err: any) {
      Alert.alert("PDF Download", err?.message || "Could not download PDF.");
    } finally {
      setBusyId(null);
    }
  };

  const handleServiceDecision = async (id: string, decision: "APPROVED" | "REJECTED") => {
    setBusyId(id);
    try {
      await apiRequest(`/services/quote/${id}/decision`, {
        method: "POST",
        body: { decision },
      });
      await loadAll();
    } catch (err: any) {
      Alert.alert("Quote", err?.message || "Could not update quote.");
    } finally {
      setBusyId(null);
    }
  };

  const handleGovtDecision = async (enquiryId: string, decision: "ACCEPTED" | "REJECTED", id: string) => {
    setBusyId(id);
    try {
      await apiRequest(`/govt/quotes/by-enquiry/${enquiryId}/decision`, {
        method: "POST",
        body: { decision },
      });
      await loadAll();
    } catch (err: any) {
      Alert.alert("Quote", err?.message || "Could not update quote.");
    } finally {
      setBusyId(null);
    }
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    ...(isGovtVerified ? [{ key: "govtQuotes" as TabKey, label: "Govt Quotes" }] : []),
    { key: "serviceQuotes", label: "Service Quotes" },
    { key: "serviceEnquiries", label: "Enquiries" },
  ];

  const activeData =
    activeTab === "govtQuotes"
      ? govtQuotes
      : activeTab === "serviceQuotes"
        ? serviceQuotes
        : serviceEnquiries;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: "Quotes & Enquiries" }} />

      <View style={styles.tabRow}>
        {tabs.map((tab) => {
          const active = tab.key === activeTab;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? colors.accent : colors.surface,
                  borderColor: active ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: active ? colors.accentText : colors.muted,
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <FlatList
          data={activeData}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadAll();
              }}
              tintColor={colors.accent}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: colors.muted }}>Nothing here yet.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const busy = busyId === item._id;

            if (activeTab === "serviceEnquiries") {
              return (
                <View
                  style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
                >
                  <View style={styles.row}>
                    <Text style={[styles.title, { color: colors.text }]}>
                      {item.service?.name || item.serviceNameSnapshot || "Service Enquiry"}
                    </Text>
                    <Text style={[styles.status, { color: colors.amber }]}>{item.status}</Text>
                  </View>
                  <Text style={{ color: colors.muted, fontSize: 13 }} numberOfLines={3}>
                    {item.requirementDetails}
                  </Text>
                  <Text style={{ color: colors.muted, fontSize: 11 }}>
                    {new Date(item.createdAt).toLocaleDateString("en-IN")}
                  </Text>
                </View>
              );
            }

            const isGovt = activeTab === "govtQuotes";
            const amount = isGovt ? item.price : item.estimatedAmount;
            const title = isGovt
              ? item.enquiry?.product?.name || "Government Quote"
              : item.enquiry?.service?.name || "Service Quote";
            const pdfPath = isGovt
              ? `/govt/quotes/${item._id}/pdf`
              : `/services/quote/${item._id}/pdf`;
            const pdfName = `${isGovt ? "Quote" : "ServiceQuote"}-${item._id.slice(-8)}.pdf`;

            return (
              <View
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <View style={styles.row}>
                  <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                    {title}
                  </Text>
                  <Text
                    style={[
                      styles.status,
                      {
                        color:
                          item.status === "ACCEPTED" || item.status === "APPROVED"
                            ? colors.success
                            : item.status === "REJECTED"
                              ? colors.danger
                              : colors.amber,
                      },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
                <Text style={[styles.amount, { color: colors.text }]}>
                  {formatINR(amount || 0)}
                </Text>
                {item.validityDate ? (
                  <Text style={{ color: colors.muted, fontSize: 12 }}>
                    Valid until {new Date(item.validityDate).toLocaleDateString("en-IN")}
                  </Text>
                ) : null}

                <View style={styles.actions}>
                  <Pressable
                    disabled={busy}
                    onPress={() => void handleDownloadPdf(pdfPath, pdfName, item._id)}
                    style={[styles.outlineBtn, { borderColor: colors.accent }]}
                  >
                    <FileDown size={15} color={colors.accent} />
                    <Text style={{ color: colors.accent, fontSize: 12, fontWeight: "700" }}>
                      PDF
                    </Text>
                  </Pressable>

                  {item.status === "SENT" ? (
                    <>
                      <Pressable
                        disabled={busy}
                        onPress={() =>
                          isGovt
                            ? void handleGovtDecision(item.enquiry?._id, "ACCEPTED", item._id)
                            : void handleServiceDecision(item._id, "APPROVED")
                        }
                        style={[styles.actionBtn, { backgroundColor: colors.success }]}
                      >
                        <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>
                          {isGovt ? "Accept" : "Approve"}
                        </Text>
                      </Pressable>
                      <Pressable
                        disabled={busy}
                        onPress={() =>
                          isGovt
                            ? void handleGovtDecision(item.enquiry?._id, "REJECTED", item._id)
                            : void handleServiceDecision(item._id, "REJECTED")
                        }
                        style={[styles.actionBtn, { backgroundColor: colors.danger }]}
                      >
                        <Text style={{ color: "#fff", fontSize: 12, fontWeight: "700" }}>
                          Reject
                        </Text>
                      </Pressable>
                    </>
                  ) : null}
                </View>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  tabRow: { flexDirection: "row", gap: 8, padding: 16, paddingBottom: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
  },
  list: { padding: 16, paddingTop: 8, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  card: { padding: 14, borderRadius: 12, borderWidth: 1, gap: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  title: { fontSize: 15, fontWeight: "700", flex: 1 },
  status: { fontSize: 11, fontWeight: "700", letterSpacing: 0.5 },
  amount: { fontSize: 18, fontWeight: "700" },
  actions: { flexDirection: "row", gap: 8, marginTop: 6 },
  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  actionBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
});
