import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  countryToFlagEmoji,
  getSeasonSchedule,
  pad,
  raceStartDate,
  type Race,
} from "@/lib/f1Api";

export default function ScheduleScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const q = useQuery({
    queryKey: ["season-schedule"],
    queryFn: getSeasonSchedule,
  });

  const topInset =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const races = q.data ?? [];
  const now = useMemo(() => new Date(), [q.dataUpdatedAt]);

  const upcomingIdx = races.findIndex((r) => {
    const d = raceStartDate(r);
    return d ? d.getTime() >= now.getTime() : false;
  });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: topInset + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {races[0]?.season ?? ""} Season
        </Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
          {races.length} races · auto-updated
        </Text>
      </View>

      {q.isLoading && races.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={races}
          keyExtractor={(r) => r.round}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: insets.bottom + 100,
          }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          refreshControl={
            <RefreshControl
              refreshing={q.isFetching}
              onRefresh={() => q.refetch()}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item, index }) => (
            <RaceCard
              race={item}
              isNext={index === upcomingIdx}
              isPast={
                upcomingIdx === -1
                  ? true
                  : index < upcomingIdx
              }
              colors={colors}
            />
          )}
          ListEmptyComponent={
            <Text style={[styles.empty, { color: colors.mutedForeground }]}>
              No schedule available.
            </Text>
          }
        />
      )}
    </View>
  );
}

function RaceCard({
  race,
  isNext,
  isPast,
  colors,
}: {
  race: Race;
  isNext: boolean;
  isPast: boolean;
  colors: ReturnType<typeof useColors>;
}) {
  const start = raceStartDate(race);
  const dateLabel = start
    ? start.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
        month: "short",
      })
    : race.date;
  const timeLabel = start && race.time
    ? start.toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "TBC";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: isNext ? colors.primary : colors.border,
          borderWidth: isNext ? 1.5 : 1,
          opacity: isPast ? 0.55 : 1,
        },
      ]}
    >
      <View style={styles.cardLeft}>
        <Text style={[styles.round, { color: colors.mutedForeground }]}>
          R{pad(parseInt(race.round, 10))}
        </Text>
        <Text style={styles.flagBig}>
          {countryToFlagEmoji(race.Circuit.Location.country)}
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.raceName, { color: colors.foreground }]}
            numberOfLines={1}
          >
            {race.raceName.replace("Grand Prix", "GP")}
          </Text>
          {isNext ? (
            <View
              style={[
                styles.nextPill,
                { backgroundColor: colors.primary },
              ]}
            >
              <Text style={styles.nextPillText}>NEXT</Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[styles.location, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {race.Circuit.Location.locality}, {race.Circuit.Location.country}
        </Text>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={12} color={colors.mutedForeground} />
          <Text style={[styles.date, { color: colors.mutedForeground }]}>
            {dateLabel} · {timeLabel}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 4,
  },
  loadingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    gap: 14,
  },
  cardLeft: {
    alignItems: "center",
    gap: 4,
    width: 44,
  },
  round: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1,
  },
  flagBig: {
    fontSize: 28,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  raceName: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    flexShrink: 1,
  },
  nextPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  nextPillText: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1,
  },
  location: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  date: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  empty: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    marginTop: 60,
  },
});
