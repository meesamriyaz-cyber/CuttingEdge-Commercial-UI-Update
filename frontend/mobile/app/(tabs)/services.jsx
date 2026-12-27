import { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ChevronRight, Wrench } from "lucide-react-native";
import { AppHeader } from "@/components/AppHeader";
import { EmptyState } from "@/components/EmptyState";
import { FadeSlideIn, ScalePressable, ShimmerBlock } from "@/components/Motion";
import { apiRequest } from "@/lib/api";
import { useAppTheme } from "@/theme/colors";

const WEBDEV_IMG = require("../../assets/images/service_webdev.jpg");

export default function ServicesScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const loadServices = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest("/services", { skipAuth: true });
      setServices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || "Could not load services");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader title="Services" />

      {loading ? (
        <View style={styles.list}>
          <ShimmerBlock width="100%" height={152} borderRadius={22} colors={colors} />
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <ShimmerBlock width="30%" height={12} colors={colors} />
              <ShimmerBlock width="70%" height={18} colors={colors} />
              <ShimmerBlock width="95%" height={14} colors={colors} />
            </View>
          ))}
        </View>
      ) : error ? (
        <EmptyState
          icon={Wrench}
          title="Could not load services"
          description={error}
          actionLabel="Try again"
          onAction={loadServices}
          colors={colors}
        />
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadServices();
              }}
              tintColor={colors.accent}
            />
          }
          ListHeaderComponent={
            <FadeSlideIn delay={0} offsetY={12}>
              <View style={styles.banner}>
                <Image source={WEBDEV_IMG} style={StyleSheet.absoluteFill} contentFit="cover" />
                <View style={styles.bannerScrim} />
                <View style={styles.bannerInner}>
                  <Text style={styles.bannerKicker}>Turnkey Delivery</Text>
                  <Text style={styles.bannerTitle}>
                    AMC, Networking & Web Engineering
                  </Text>
                  <Text style={styles.bannerSub}>
                    Tap any service to submit requirements and receive an official quotation.
                  </Text>
                </View>
              </View>
            </FadeSlideIn>
          }
          ListEmptyComponent={
            <EmptyState
              icon={Wrench}
              title="No services listed yet"
              description="Check back shortly for managed IT and development services."
              colors={colors}
            />
          }
          renderItem={({ item, index }) => (
            <FadeSlideIn delay={60 + Math.min(index * 45, 220)} offsetY={12}>
              <ScalePressable
                onPress={() => router.push(`/service/${item.slug}`)}
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.cardTop}>
                  <Text style={[styles.indexNum, { color: colors.accent }]}>
                    {String(index + 1).padStart(2, "0")}
                  </Text>
                  <Text style={[styles.metaLine, { color: colors.muted }]} numberOfLines={1}>
                    {item.category || "Enterprise Service"}
                  </Text>
                  <ChevronRight size={17} color={colors.muted} />
                </View>
                <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
                {item.description ? (
                  <Text style={[styles.desc, { color: colors.muted }]} numberOfLines={3}>
                    {item.description}
                  </Text>
                ) : null}
                {item.rateLabel ? (
                  <Text style={[styles.rate, { color: colors.amber }]}>
                    {item.rateLabel}
                  </Text>
                ) : null}
              </ScalePressable>
            </FadeSlideIn>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12, paddingBottom: 28 },
  banner: {
    borderRadius: 22,
    overflow: "hidden",
    minHeight: 156,
    justifyContent: "flex-end",
    marginBottom: 4,
  },
  bannerScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 9, 18, 0.62)",
  },
  bannerInner: {
    padding: 18,
    gap: 5,
  },
  bannerKicker: {
    color: "#F5B041",
    fontSize: 11.5,
    fontWeight: "700",
  },
  bannerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  bannerSub: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: 16,
    gap: 6,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  indexNum: {
    fontSize: 12,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  metaLine: {
    flex: 1,
    fontSize: 12,
    fontWeight: "500",
  },
  name: { fontSize: 17, fontWeight: "700" },
  desc: { fontSize: 13.5, lineHeight: 19 },
  rate: { fontSize: 13, fontWeight: "700", marginTop: 4 },
});
