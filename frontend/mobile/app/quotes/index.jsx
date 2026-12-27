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
} from "react-native";
import { useFocusEffect } from "expo-router";
import { FileDown, FileText } from "lucide-react-native";
import { formatINR } from "@shared/pricing";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { downloadAndSharePdf } from "@/lib/pdf";
import { useAuthStore } from "@/store/authStore";
import { useAppTheme } from "@/theme/colors";

export default function QuotesScreen() {
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);
  const isGovtVerified =
    user?.clientType === "PUBLIC" && user?.govtValidationStatus === "VERIFIED";

  const [activeTab, setActiveTab] = useState(
    isGovtVerified ? "govtQuotes" : "serviceQuotes",
  );
  const [serviceQuotes, setServiceQuotes] = useState([]);
  const [serviceEnquiries, setServiceEnquiries] = useState([]);
  const [govtQuotes, setGovtQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const loadAll = useCallback(async () => {
    let anyFailed = false;
    try {
      const tasks = [
        apiRequest("/services/quote/my").catch(() => {
          anyFailed = true;
          return [];
        }),
        apiRequest("/services/enquiry/my").catch(() => {
          anyFailed = true;
          return [];
        }),
      ];
      if (isGovtVerified) {
        tasks.push(
          apiRequest("/govt/quotes/my").catch(() => {
            anyFailed = true;
            return [];
          }),
        );
      }

      const [sq, se, gq] = await Promise.all(tasks);
      setServiceQuotes(Array.isArray(sq) ? sq : []);
      setServiceEnquiries(Array.isArray(se) ? se : []);
      setGovtQuotes(Array.isArray(gq) ? gq : []);
      if (anyFailed) {
        Alert.alert("Some records unavailable", "Pull down to retry loading your quotes.");
      }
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

  const handleDownloadPdf = async (path, filename, id) => {
    setBusyId(id);
    try {
      await downloadAndSharePdf(path, filename);
    } catch (err) {
      Alert.alert("PDF Download", err?.message || "Could not download PDF.");
    } finally {
      setBusyId(null);
    }
  };

  const confirmDecision = (label, onConfirm, destructive = false) => {
    Alert.alert(
      `${label} quote?`,
      `Are you sure you want to ${label.toLowerCase()} this formal quotation?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: label,
          style: destructive ? "destructive" : "default",
          onPress: onConfirm,
        },
      ],
    );
  };

  const handleServiceDecision = async (id, decision) => {
    setBusyId(id);
    try {
      await apiRequest(`/services/quote/${id}/decision`, {
        method: "POST",
        body: { decision },
      });
      await loadAll();
    } catch (err) {
      Alert.alert("Quote", err?.message || "Could not update quote.");
    } finally {
      setBusyId(null);
    }
  };

  const handleGovtDecision = async (enquiryId, decision, id) => {
    setBusyId(id);
    try {
      await apiRequest(`/govt/quotes/by-enquiry/${enquiryId}/decision`, {
        method: "POST",
        body: { decision },
      });
      await loadAll();
    } catch (err) {
      Alert.alert("Quote", err?.message || "Could not update quote.");
    } finally {
      setBusyId(null);
    }
  };

  const tabs = [
    ...(isGovtVerified ? [{ key: "govtQuotes", label: "Govt Quotes" }] : []),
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
      <AppHeader title="Quotes & Enquiries" showBack />

      <View style={styles.segmentWrap}>
        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.surfaceElevated },
          ]}
        >
          {tabs.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[
                  styles.tabBtn,
                  active && { backgroundColor: colors.surface },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12.5,
                    fontWeight: "700",
                    color: active ? colors.text : colors.muted,
                  }}
                  numberOfLines={1}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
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
          showsVerticalScrollIndicator={false}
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
            <EmptyState
              icon={FileText}
              title="Nothing here yet"
              description="Submitted enquiries and formal quotations will appear here."
              colors={colors}
            />
          }
          renderItem={({ item, index }) => {
            const busy = busyId === item._id;

            if (activeTab === "serviceEnquiries") {
              return (
                <FadeSlideIn delay={Math.min(index * 40, 200)} offsetY={12}>
                  <View
                    style={[
                      styles.card,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={styles.row}>
                      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                        {item.service?.name || item.serviceNameSnapshot || "Service Enquiry"}
                      </Text>
                      <Text style={[styles.status, { color: colors.amber }]}>{item.status}</Text>
                    </View>
                    <Text style={{ color: colors.textSecondary, fontSize: 13.5, lineHeight: 19 }} numberOfLines={3}>
                      {item.requirementDetails}
                    </Text>
                    <Text style={{ color: colors.muted, fontSize: 12 }}>
                      {new Date(item.createdAt).toLocaleDateString("en-IN")}
                    </Text>
                  </View>
                </FadeSlideIn>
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

            const statusColor =
              item.status === "ACCEPTED" || item.status === "APPROVED"
                ? colors.success
                : item.status === "REJECTED"
                  ? colors.danger
                  : colors.amber;

            return (
              <FadeSlideIn delay={Math.min(index * 40, 200)} offsetY={12}>
                <View
                  style={[
                    styles.card,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.row}>
                    <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
                      {title}
                    </Text>
                    <Text style={[styles.status, { color: statusColor }]}>{item.status}</Text>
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
                    <ScalePressable
                      disabled={busy}
                      onPress={() => void handleDownloadPdf(pdfPath, pdfName, item._id)}
                      style={[styles.pdfBtn, { backgroundColor: colors.accentSoft }]}
                    >
                      <FileDown size={15} color={colors.accent} />
                      <Text style={{ color: colors.accent, fontSize: 13, fontWeight: "700" }}>
                        PDF
                      </Text>
                    </ScalePressable>

                    {item.status === "SENT" ? (
                      <>
                        <ScalePressable
                          disabled={busy}
                          onPress={() =>
                            confirmDecision(isGovt ? "Accept" : "Approve", () =>
                              isGovt
                                ? void handleGovtDecision(item.enquiry?._id, "ACCEPTED", item._id)
                                : void handleServiceDecision(item._id, "APPROVED"),
                            )
                          }
                          style={[styles.actionBtn, { backgroundColor: colors.success }]}
                        >
                          <Text style={{ color: "#FFFFFF", fontSize: 13, fontWeight: "700" }}>
                            {isGovt ? "Accept" : "Approve"}
                          </Text>
                        </ScalePressable>
                        <ScalePressable
                          disabled={busy}
                          onPress={() =>
                            confirmDecision(
                              "Reject",
                              () =>
                                isGovt
                                  ? void handleGovtDecision(
                                      item.enquiry?._id,
                                      "REJECTED",
                                      item._id,
                                    )
                                  : void handleServiceDecision(item._id, "REJECTED"),
                              true,
                            )
                          }
                          style={[styles.actionBtn, { backgroundColor: colors.dangerSoft }]}
                        >
                          <Text style={{ color: colors.danger, fontSize: 13, fontWeight: "700" }}>
                            Reject
                          </Text>
                        </ScalePressable>
                      </>
                    ) : null}
                  </View>
                </View>
              </FadeSlideIn>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  segmentWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  segmentBar: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 14,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    minHeight: 40,
    justifyContent: "center",
  },
  list: { padding: 16, paddingTop: 10, gap: 12 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    padding: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  title: { fontSize: 15, fontWeight: "700", flex: 1 },
  status: { fontSize: 12, fontWeight: "700" },
  amount: { fontSize: 20, fontWeight: "800", fontVariant: ["tabular-nums"] },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  pdfBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    minHeight: 40,
  },
  actionBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
  },
});
