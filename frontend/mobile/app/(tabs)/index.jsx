import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowRight, Menu, ShieldCheck, ShoppingBag } from "lucide-react-native";
import { BrandLogo } from "@/components/BrandLogo";
import { BrandMarquee } from "@/components/BrandMarquee";
import { FadeSlideIn, ScalePressable } from "@/components/Motion";
import { useCartStore } from "@/store/cartStore";
import { useUIStore } from "@/store/uiStore";
import { useAppTheme } from "@/theme/colors";

const HERO_IMG = require("../../assets/images/kashmir_tech_hero.jpg");
const WORKSTATION_IMG = require("../../assets/images/stage_workstation.jpg");
const PRINTER_IMG = require("../../assets/images/stage_printer.jpg");
const UPS_IMG = require("../../assets/images/stage_ups.jpg");
const WEBDEV_IMG = require("../../assets/images/service_webdev.jpg");
const AMC_IMG = require("../../assets/images/service_amc.jpg");

const SHOWCASE_CARDS = [
  {
    title: "Computing & Workstations",
    meta: "HP · Dell · Lenovo · ASUS",
    image: WORKSTATION_IMG,
    route: "/(tabs)/products?search=laptop",
  },
  {
    title: "Printing & Displays",
    meta: "Canon · Printronix · BenQ",
    image: PRINTER_IMG,
    route: "/(tabs)/products?search=printer",
  },
  {
    title: "Power & Protection",
    meta: "Microtek Online UPS",
    image: UPS_IMG,
    route: "/(tabs)/products?search=ups",
  },
  {
    title: "Web & Digital Systems",
    meta: "Portals · Apps · Commerce",
    image: WEBDEV_IMG,
    route: "/(tabs)/services",
  },
];

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const openDrawer = useUIStore((s) => s.openDrawer);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
  );

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + 8,
            backgroundColor: colors.bg,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={openDrawer}
          style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
          accessibilityLabel="Open navigation drawer"
        >
          <Menu size={20} color={colors.text} />
        </Pressable>

        <View style={styles.brandCenter}>
          <BrandLogo size={26} color={colors.accent} bg={colors.accentSoft} />
          <Text
            style={[styles.brandName, { color: colors.text }]}
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
          >
            Cutting Edge Enterprises
          </Text>
        </View>

        <Pressable
          onPress={() => router.push("/(tabs)/cart")}
          style={[styles.iconBtn, { backgroundColor: colors.surfaceElevated }]}
          accessibilityLabel="Open cart"
        >
          <ShoppingBag size={19} color={colors.text} />
          {cartCount > 0 ? (
            <View style={[styles.dotBadge, { backgroundColor: colors.accent }]}>
              <Text style={[styles.dotBadgeText, { color: colors.accentText }]}>
                {cartCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 32 }]}
      >
        <FadeSlideIn delay={0} offsetY={16} style={styles.padded}>
          <View style={styles.heroCard}>
            <Image source={HERO_IMG} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={styles.heroScrim} />
            <View style={styles.heroInner}>
              <Text style={styles.heroKicker}>Srinagar · Est. 2012</Text>
              <Text style={styles.heroTitle}>
                Enterprise products & services, built for the Valley.
              </Text>
              <Text style={styles.heroSubtitle}>
                Computing, printing, power, displays, and web engineering with GST invoicing and GeM compliance.
              </Text>

              <ScalePressable
                onPress={() => router.push("/(tabs)/products")}
                style={[styles.heroCta, { backgroundColor: colors.accent }]}
              >
                <Text style={[styles.heroCtaText, { color: colors.accentText }]}>
                  Browse Products
                </Text>
                <ArrowRight size={17} color={colors.accentText} />
              </ScalePressable>
            </View>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={90} offsetY={14} style={styles.padded}>
          <View
            style={[
              styles.metricsStrip,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.metricCell}>
              <Text style={[styles.metricVal, { color: colors.text }]}>GeM</Text>
              <Text style={[styles.metricLabel, { color: colors.muted }]}>Registered</Text>
            </View>
            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
            <View style={styles.metricCell}>
              <Text style={[styles.metricVal, { color: colors.text }]}>40+</Text>
              <Text style={[styles.metricLabel, { color: colors.muted }]}>Institutions</Text>
            </View>
            <View style={[styles.metricDivider, { backgroundColor: colors.border }]} />
            <View style={styles.metricCell}>
              <Text style={[styles.metricVal, { color: colors.text }]}>24h</Text>
              <Text style={[styles.metricLabel, { color: colors.muted }]}>SLA Support</Text>
            </View>
          </View>
        </FadeSlideIn>

        <FadeSlideIn delay={150} offsetY={12}>
          <BrandMarquee colors={colors} />
        </FadeSlideIn>

        <FadeSlideIn delay={210} offsetY={16} style={styles.showcaseSection}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Explore solutions</Text>
            <Pressable onPress={() => router.push("/(tabs)/products")} hitSlop={8}>
              <Text style={[styles.seeAll, { color: colors.accent }]}>See all</Text>
            </Pressable>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.carousel}
          >
            {SHOWCASE_CARDS.map((card) => (
              <ScalePressable
                key={card.title}
                onPress={() => router.push(card.route)}
                style={[
                  styles.showcaseCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Image source={card.image} style={styles.showcaseImg} contentFit="cover" />
                <View style={styles.showcaseBody}>
                  <Text style={[styles.showcaseTitle, { color: colors.text }]} numberOfLines={1}>
                    {card.title}
                  </Text>
                  <Text style={[styles.showcaseMeta, { color: colors.muted }]} numberOfLines={1}>
                    {card.meta}
                  </Text>
                </View>
              </ScalePressable>
            ))}
          </ScrollView>
        </FadeSlideIn>

        <FadeSlideIn delay={260} offsetY={16} style={styles.padded}>
          <ScalePressable
            onPress={() => router.push("/(tabs)/services")}
            style={[
              styles.serviceBanner,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image source={AMC_IMG} style={styles.serviceThumb} contentFit="cover" />
            <View style={styles.serviceTextCol}>
              <Text style={[styles.serviceKicker, { color: colors.amber }]}>
                Managed & Custom
              </Text>
              <Text style={[styles.serviceTitle, { color: colors.text }]}>
                AMC, Networking & Web Services
              </Text>
              <Text style={[styles.serviceDesc, { color: colors.muted }]} numberOfLines={2}>
                Request formal quotations and track approvals directly inside the app.
              </Text>
            </View>
            <ArrowRight size={18} color={colors.muted} />
          </ScalePressable>
        </FadeSlideIn>

        <FadeSlideIn delay={310} offsetY={14} style={styles.padded}>
          <View style={styles.trustLine}>
            <ShieldCheck size={16} color={colors.success} />
            <Text style={[styles.trustText, { color: colors.muted }]}>
              Keychain-protected sessions · Official GST invoices · Razorpay UPI
            </Text>
          </View>
        </FadeSlideIn>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  brandCenter: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 8,
  },
  brandName: {
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: -0.3,
    flexShrink: 1,
  },
  dotBadge: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  dotBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  scrollContent: {
    paddingTop: 16,
    gap: 20,
  },
  padded: {
    paddingHorizontal: 16,
  },
  heroCard: {
    borderRadius: 24,
    overflow: "hidden",
    minHeight: 310,
    justifyContent: "flex-end",
  },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 9, 18, 0.56)",
  },
  heroInner: {
    padding: 22,
    gap: 10,
  },
  heroKicker: {
    color: "#F5B041",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 33,
    letterSpacing: -0.6,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 14,
    lineHeight: 20,
  },
  heroCta: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    alignSelf: "flex-start",
    minHeight: 46,
  },
  heroCtaText: {
    fontSize: 14,
    fontWeight: "700",
  },
  metricsStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 16,
  },
  metricCell: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  metricDivider: {
    width: StyleSheet.hairlineWidth,
    height: 28,
  },
  metricVal: {
    fontSize: 19,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: "500",
  },
  showcaseSection: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: "700",
  },
  carousel: {
    paddingHorizontal: 16,
    gap: 12,
  },
  showcaseCard: {
    width: 220,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  showcaseImg: {
    width: "100%",
    height: 128,
  },
  showcaseBody: {
    padding: 14,
    gap: 3,
  },
  showcaseTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  showcaseMeta: {
    fontSize: 12,
  },
  serviceBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 12,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  serviceThumb: {
    width: 72,
    height: 72,
    borderRadius: 14,
  },
  serviceTextCol: {
    flex: 1,
    gap: 3,
  },
  serviceKicker: {
    fontSize: 11,
    fontWeight: "700",
  },
  serviceTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  serviceDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  trustLine: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 4,
  },
  trustText: {
    fontSize: 11.5,
  },
});
