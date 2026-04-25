import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  countryToFlagEmoji,
  formatCountdown,
  getLastRaceResults,
  getNextRace,
  pad,
  raceStartDate,
  sessionDate,
  teamColor,
  type Session,
} from "@/lib/f1Api";

export default function RaceScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const nextQuery = useQuery({
    queryKey: ["next-race"],
    queryFn: getNextRace,
  });
  const lastQuery = useQuery({
    queryKey: ["last-results"],
    queryFn: getLastRaceResults,
  });

  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const refreshing = nextQuery.isFetching || lastQuery.isFetching;
  const onRefresh = () => {
    nextQuery.refetch();
    lastQuery.refetch();
  };

  const next = nextQuery.data ?? null;
  const last = lastQuery.data ?? null;
  const target = useMemo(() => raceStartDate(next), [next]);
  const countdown = target ? formatCountdown(target, now) : null;

  const topInset =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const sessions: { label: string; session: Session | undefined }[] = next
    ? [
        { label: "FP1", session: next.FirstPractice },
        { label: "FP2", session: next.SecondPractice },
        { label: "FP3", session: next.ThirdPractice },
        { label: "Sprint Q", session: next.SprintQualifying },
        { label: "Sprint", session: next.Sprint },
        { label: "Qualifying", session: next.Qualifying },
        { label: "Race", session: { date: next.date, time: next.time } },
      ].filter((s) => s.session?.date)
    : [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: topInset + 16,
        paddingBottom: insets.bottom + 100,
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    >
      <View style={styles.headerRow}>
        <Text style={[styles.brand, { color: colors.foreground }]}>
          F1 <Text style={{ color: colors.primary }}>LIVE</Text>
        </Text>
        <View
          style={[
            styles.livePill,
            {
              backgroundColor: refreshing ? colors.primary : colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.dot,
              { backgroundColor: refreshing ? "#fff" : colors.primary },
            ]}
          />
          <Text
            style={[
              styles.livePillText,
              { color: refreshing ? "#fff" : colors.mutedForeground },
            ]}
          >
            {refreshing ? "SYNC" : "LIVE"}
          </Text>
        </View>
      </View>

      {nextQuery.isLoading && !next ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : next ? (
        <View
          style={[
            styles.heroCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={styles.heroHeader}>
            <Text style={[styles.flag]}>
              {countryToFlagEmoji(next.Circuit.Location.country)}
            </Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
                ROUND {next.round} · NEXT RACE
              </Text>
              <Text
                style={[styles.raceName, { color: colors.foreground }]}
                numberOfLines={2}
              >
                {next.raceName.replace("Grand Prix", "GP")}
              </Text>
              <Text
                style={[styles.circuit, { color: colors.mutedForeground }]}
                numberOfLines={1}
              >
                {next.Circuit.circuitName}
              </Text>
            </View>
          </View>

          {countdown ? (
            <View style={styles.countdownRow}>
              <CountdownCell
                value={countdown.days}
                label="DAYS"
                colors={colors}
              />
              <CountdownCell
                value={countdown.hours}
                label="HRS"
                colors={colors}
              />
              <CountdownCell
                value={countdown.minutes}
                label="MIN"
                colors={colors}
              />
              <CountdownCell
                value={countdown.seconds}
                label="SEC"
                colors={colors}
              />
            </View>
          ) : null}
          {countdown?.isPast ? (
            <Text style={[styles.liveLabel, { color: colors.primary }]}>
              RACE WEEKEND IN PROGRESS
            </Text>
          ) : null}
        </View>
      ) : (
        <EmptyCard
          colors={colors}
          icon="calendar"
          title="Season completed"
          subtitle="No upcoming races scheduled."
        />
      )}

      {sessions.length > 0 ? (
        <View style={styles.sectionWrap}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Weekend Schedule
          </Text>
          <View
            style={[
              styles.sessionsCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {sessions.map((s, i) => {
              const d = sessionDate(s.session);
              return (
                <View
                  key={s.label}
                  style={[
                    styles.sessionRow,
                    i < sessions.length - 1
                      ? {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: colors.border,
                        }
                      : null,
                  ]}
                >
                  <Text
                    style={[
                      styles.sessionLabel,
                      { color: colors.foreground },
                    ]}
                  >
                    {s.label}
                  </Text>
                  <Text
                    style={[
                      styles.sessionTime,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    {d
                      ? d.toLocaleString(undefined, {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "TBC"}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={styles.sectionWrap}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Last Race
          </Text>
          {last ? (
            <Text
              style={[styles.sectionSub, { color: colors.mutedForeground }]}
              numberOfLines={1}
            >
              {countryToFlagEmoji(last.Circuit.Location.country)}{" "}
              {last.raceName.replace("Grand Prix", "GP")}
            </Text>
          ) : null}
        </View>

        {lastQuery.isLoading && !last ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={colors.primary} />
          </View>
        ) : last && last.Results?.length ? (
          <View
            style={[
              styles.resultsCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            {last.Results.slice(0, 10).map((r, i) => (
              <View
                key={r.Driver.driverId}
                style={[
                  styles.resultRow,
                  i < 9
                    ? {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.border,
                      }
                    : null,
                ]}
              >
                <Text
                  style={[
                    styles.position,
                    {
                      color:
                        i === 0
                          ? "#FFD700"
                          : i === 1
                          ? "#C0C0C0"
                          : i === 2
                          ? "#CD7F32"
                          : colors.mutedForeground,
                    },
                  ]}
                >
                  {pad(parseInt(r.position, 10))}
                </Text>
                <View
                  style={[
                    styles.teamStripe,
                    { backgroundColor: teamColor(r.Constructor.constructorId) },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.driverName, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {r.Driver.givenName.charAt(0)}. {r.Driver.familyName}
                  </Text>
                  <Text
                    style={[
                      styles.teamName,
                      { color: colors.mutedForeground },
                    ]}
                    numberOfLines={1}
                  >
                    {r.Constructor.name}
                  </Text>
                </View>
                <View style={styles.resultRight}>
                  <Text
                    style={[styles.points, { color: colors.foreground }]}
                  >
                    {r.points}
                  </Text>
                  <Text
                    style={[
                      styles.pointsLabel,
                      { color: colors.mutedForeground },
                    ]}
                  >
                    PTS
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <EmptyCard
            colors={colors}
            icon="flag"
            title="No results yet"
            subtitle="Pull to refresh once the race finishes."
          />
        )}
      </View>
    </ScrollView>
  );
}

function CountdownCell({
  value,
  label,
  colors,
}: {
  value: number;
  label: string;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View
      style={[
        styles.cdCell,
        { backgroundColor: colors.background, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.cdValue, { color: colors.foreground }]}>
        {pad(value)}
      </Text>
      <Text style={[styles.cdLabel, { color: colors.mutedForeground }]}>
        {label}
      </Text>
    </View>
  );
}

function EmptyCard({
  colors,
  icon,
  title,
  subtitle,
}: {
  colors: ReturnType<typeof useColors>;
  icon: keyof typeof Feather.glyphMap;
  title: string;
  subtitle: string;
}) {
  return (
    <View
      style={[
        styles.emptyCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Feather name={icon} size={26} color={colors.mutedForeground} />
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>
        {title}
      </Text>
      <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
        {subtitle}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  brand: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  livePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  livePillText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 1,
  },
  loadingBox: {
    height: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCard: {
    marginHorizontal: 20,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    gap: 18,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  flag: {
    fontSize: 40,
  },
  eyebrow: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  raceName: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.4,
  },
  circuit: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    marginTop: 2,
  },
  countdownRow: {
    flexDirection: "row",
    gap: 8,
  },
  cdCell: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  cdValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -1,
  },
  cdLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 2,
  },
  liveLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 1.5,
    textAlign: "center",
  },
  sectionWrap: {
    marginTop: 28,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    marginBottom: 10,
  },
  sectionSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    flexShrink: 1,
  },
  sessionsCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  sessionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  sessionTime: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  resultsCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  position: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    width: 26,
    textAlign: "center",
  },
  teamStripe: {
    width: 4,
    height: 32,
    borderRadius: 2,
  },
  driverName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  teamName: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  resultRight: {
    alignItems: "flex-end",
  },
  points: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  pointsLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 2,
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 32,
    paddingHorizontal: 20,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    marginTop: 4,
  },
  emptySub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    textAlign: "center",
  },
});
