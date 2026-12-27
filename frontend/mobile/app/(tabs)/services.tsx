import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useRouter } from "expo-router";
import { apiRequest } from "@/lib/api";
import { usePalette } from "@/theme/colors";

interface ServiceItem {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  category?: string;
  rateLabel?: string;
}

export default function ServicesScreen() {
  const scheme = useColorScheme();
  const colors = usePalette(scheme);
  const router = useRouter();

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    try {
      setError(null);
      const data = await apiRequest("/services", { skipAuth: true });
      setServices(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || "Could not load services");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {error ? (
        <View style={styles.center}>
          <Text style={{ color: colors.danger }}>{error}</Text>
        </View>
      ) : (
        <FlatList
          data={services}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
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
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: colors.muted }}>No services available yet.</Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/service/${item.slug}`)}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {item.category ? (
                <Text style={[styles.category, { color: colors.amber }]}>
                  {item.category}
                </Text>
              ) : null}
              <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
              {item.description ? (
                <Text style={[styles.desc, { color: colors.muted }]} numberOfLines={3}>
                  {item.description}
                </Text>
              ) : null}
              {item.rateLabel ? (
                <Text style={[styles.rate, { color: colors.accent }]}>{item.rateLabel}</Text>
              ) : null}
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16, gap: 12 },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  category: { fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  name: { fontSize: 16, fontWeight: "700" },
  desc: { fontSize: 13, lineHeight: 19 },
  rate: { fontSize: 13, fontWeight: "600", marginTop: 4 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
});
