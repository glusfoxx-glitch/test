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
  const data = (await res.json()) as GrandPrix[];
  return data.map((gp) =>
    gp.image && gp.image.startsWith("/")
      ? { ...gp, image: `${API_BASE}${gp.image}` }
      : gp,
  );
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
          <View style={{ marginBottom: 12 }}>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              FORMULA 1
            </Text>
            <Text style={[styles.title, { color: colors.foreground }]}>
              Grands Prix
            </Text>
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
              {data?.length ?? 0} courses cette saison
            </Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View style={[styles.accent, { backgroundColor: colors.primary }]} />
            <View style={[styles.imageWrap, { backgroundColor: "#fff" }]}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
              ) : null}
              <View
                style={[
                  styles.roundBadge,
                  {
                    backgroundColor: "rgba(13,13,15,0.85)",
                    borderColor: "rgba(255,255,255,0.15)",
                  },
                ]}
              >
                <Text style={[styles.roundLabel, { color: "#a1a1aa" }]}>
                  ROUND
                </Text>
                <Text style={[styles.roundNumber, { color: "#fff" }]}>
                  {String(index + 1).padStart(2, "0")}
                </Text>
              </View>
            </View>
            <View style={styles.cardBody}>
              <Text
                style={[styles.cardCountry, { color: colors.primary }]}
                numberOfLines={1}
              >
                {item.country.toUpperCase()}
              </Text>
              <Text
                style={[styles.cardTitle, { color: colors.cardForeground }]}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              <Text
                style={[styles.cardMeta, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {item.circuit}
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
  eyebrow: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: { fontSize: 32, fontWeight: "700", fontFamily: "Inter_700Bold" },
  subtitle: { fontSize: 14, marginTop: 4, fontFamily: "Inter_400Regular" },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
  accent: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 4,
    zIndex: 2,
  },
  imageWrap: {
    width: "100%",
    height: 180,
    position: "relative",
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  roundBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    minWidth: 56,
  },
  roundLabel: {
    fontSize: 9,
    letterSpacing: 1.2,
    fontFamily: "Inter_700Bold",
  },
  roundNumber: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    lineHeight: 22,
  },
  cardBody: {
    padding: 16,
    gap: 4,
  },
  cardTitle: { fontSize: 18, fontWeight: "700", fontFamily: "Inter_700Bold" },
  cardMeta: { fontSize: 13, fontFamily: "Inter_400Regular" },
  cardCountry: {
    fontSize: 11,
    letterSpacing: 1.5,
    fontFamily: "Inter_700Bold",
  },
});
