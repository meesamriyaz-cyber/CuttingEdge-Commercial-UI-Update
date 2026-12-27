import { Pressable, ScrollView, StyleSheet, Text, View, useColorScheme } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowRight, Package, ShieldCheck, Wrench } from "lucide-react-native";
import { usePalette } from "@/theme/colors";

export default function HomeScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={[styles.kicker, { color: colors.amber }]}>
          CUTTING EDGE ENTERPRISES · SRINAGAR
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          Enterprise products & services across the Valley.
        </Text>
        <Text style={[styles.lead, { color: colors.muted }]}>
          Browse computing, printing, display, power, and workspace products, request government or commercial quotes, and track orders from your phone.
        </Text>

        <View style={styles.actions}>
          <Pressable
            onPress={() => router.push("/(tabs)/products")}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <Package color={colors.accentText} size={18} />
            <Text style={[styles.primaryBtnText, { color: colors.accentText }]}>
              Browse Products
            </Text>
            <ArrowRight color={colors.accentText} size={18} />
          </Pressable>

          <Pressable
            onPress={() => router.push("/(tabs)/services")}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Wrench color={colors.text} size={18} />
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>
              Services & Web
            </Text>
          </Pressable>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: colors.text }]}>GeM</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>
                Registered Seller
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: colors.text }]}>40+</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>
                Offices & Institutions
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statVal, { color: colors.text }]}>24h</Text>
              <Text style={[styles.statLabel, { color: colors.muted }]}>
                SLA Response
              </Text>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.cardHeader}>
            <ShieldCheck color={colors.success} size={20} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>
              Secure mobile session
            </Text>
          </View>
          <Text style={[styles.cardBody, { color: colors.muted }]}>
            Tokens are stored in the device keychain via SecureStore and refreshed automatically.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { padding: 20, gap: 20 },
  kicker: { fontSize: 12, fontWeight: "700", letterSpacing: 1.2, marginTop: 12 },
  title: { fontSize: 32, fontWeight: "700", lineHeight: 38, letterSpacing: -0.6 },
  lead: { fontSize: 15, lineHeight: 22 },
  actions: { gap: 12, marginTop: 4 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 10,
  },
  primaryBtnText: { fontSize: 15, fontWeight: "700" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryBtnText: { fontSize: 15, fontWeight: "600" },
  card: {
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  statsRow: { flexDirection: "row", justifyContent: "space-between" },
  statItem: { flex: 1, gap: 4 },
  statVal: { fontSize: 22, fontWeight: "700" },
  statLabel: { fontSize: 12 },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  cardTitle: { fontSize: 15, fontWeight: "600" },
  cardBody: { fontSize: 13, lineHeight: 19 },
});
