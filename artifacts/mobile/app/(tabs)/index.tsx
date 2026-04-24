import { useQuery } from "@tanstack/react-query";
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

type GrandPrix = {
  id: string;
  name: string;
  circuit: string;
  country: string;
  image?: string;
};

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "";

async function fetchGrandsPrix(): Promise<GrandPrix[]> {
  const res = await fetch(`${API_BASE}/api/f1/gps`);
  if (!res.ok) throw new Error("Failed to load Grands Prix");
  return res.json();
}

export default function TabOneScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["f1", "grandsPrix"],
    queryFn: fetchGrandsPrix,
  });

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.error, { color: colors.destructive }]}>
          {(error as Error).message}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: insets.bottom + 100,
          paddingHorizontal: 16,
          gap: 12,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={{ marginBottom: 8 }}>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Grands Prix
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              Saison Formule 1
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderRadius: 12,
              },
            ]}
          >
            {item.image ? (
              <Image
                source={{ uri: item.image }}
                style={[styles.cardImage, { backgroundColor: colors.muted }]}
                resizeMode="contain"
              />
            ) : null}
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.cardForeground }]}>
                {item.name}
              </Text>
              <Text style={[styles.cardMeta, { color: colors.mutedForeground }]}>
                {item.circuit}
              </Text>
              <Text style={[styles.cardCountry, { color: colors.primary }]}>
                {item.country}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  error: { fontSize: 14, paddingHorizontal: 24, textAlign: "center" },
  title: { fontSize: 28, fontWeight: "700", fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 14, marginTop: 2, fontFamily: "Inter_400Regular" },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  cardImage: {
    width: "100%",
    height: 180,
  },
  cardBody: {
    padding: 16,
    gap: 4,
  },
  cardTitle: { fontSize: 17, fontWeight: "600", fontFamily: "Inter_600SemiBold" },
  cardMeta: { fontSize: 14, fontFamily: "Inter_400Regular" },
  cardCountry: { fontSize: 13, fontWeight: "500", fontFamily: "Inter_500Medium" },
});
