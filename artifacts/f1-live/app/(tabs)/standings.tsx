import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  getConstructorStandings,
  getDriverStandings,
  pad,
  teamColor,
  type ConstructorStanding,
  type DriverStanding,
} from "@/lib/f1Api";

type Tab = "drivers" | "teams";

export default function StandingsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("drivers");

  const driversQ = useQuery({
    queryKey: ["driver-standings"],
    queryFn: getDriverStandings,
  });
  const teamsQ = useQuery({
    queryKey: ["constructor-standings"],
    queryFn: getConstructorStandings,
  });

  const refreshing = driversQ.isFetching || teamsQ.isFetching;
  const onRefresh = () => {
    driversQ.refetch();
    teamsQ.refetch();
  };

  const topInset =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  const data: (DriverStanding | ConstructorStanding)[] =
    tab === "drivers" ? driversQ.data ?? [] : teamsQ.data ?? [];
  const isLoading = tab === "drivers" ? driversQ.isLoading : teamsQ.isLoading;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={[styles.header, { paddingTop: topInset + 12 }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          Standings
        </Text>
        <View
          style={[
            styles.tabs,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          {(["drivers", "teams"] as Tab[]).map((t) => {
            const active = t === tab;
            return (
              <Pressable
                key={t}
                onPress={() => setTab(t)}
                style={[
                  styles.tab,
                  active
                    ? { backgroundColor: colors.primary }
                    : { backgroundColor: "transparent" },
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    {
                      color: active ? "#fff" : colors.mutedForeground,
                    },
                  ]}
                >
                  {t === "drivers" ? "Drivers" : "Teams"}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {isLoading && data.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item, idx) =>
            tab === "drivers"
              ? (item as DriverStanding).Driver.driverId
              : (item as ConstructorStanding).Constructor.constructorId +
                "-" +
                idx
          }
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingTop: 8,
            paddingBottom: insets.bottom + 100,
          }}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          renderItem={({ item, index }) => {
            if (tab === "drivers") {
              const d = item as DriverStanding;
              const cId = d.Constructors[0]?.constructorId ?? "";
              const cName = d.Constructors[0]?.name ?? "—";
              return (
                <Row
                  position={index + 1}
                  stripe={teamColor(cId)}
                  primary={`${d.Driver.givenName.charAt(0)}. ${d.Driver.familyName}`}
                  secondary={cName}
                  points={d.points}
                  wins={d.wins}
                  colors={colors}
                />
              );
            }
            const c = item as ConstructorStanding;
            return (
              <Row
                position={index + 1}
                stripe={teamColor(c.Constructor.constructorId)}
                primary={c.Constructor.name}
                secondary={c.Constructor.nationality}
                points={c.points}
                wins={c.wins}
                colors={colors}
              />
            );
          }}
          ListEmptyComponent={
            <Text
              style={[
                styles.empty,
                { color: colors.mutedForeground },
              ]}
            >
              No standings available yet.
            </Text>
          }
        />
      )}
    </View>
  );
}

function Row({
  position,
  stripe,
  primary,
  secondary,
  points,
  wins,
  colors,
}: {
  position: number;
  stripe: string;
  primary: string;
  secondary: string;
  points: string;
  wins: string;
  colors: ReturnType<typeof useColors>;
}) {
  const medal =
    position === 1
      ? "#FFD700"
      : position === 2
      ? "#C0C0C0"
      : position === 3
      ? "#CD7F32"
      : colors.mutedForeground;

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.pos, { color: medal }]}>{pad(position)}</Text>
      <View style={[styles.stripe, { backgroundColor: stripe }]} />
      <View style={{ flex: 1 }}>
        <Text
          style={[styles.primary, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {primary}
        </Text>
        <Text
          style={[styles.secondary, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {secondary} · {wins} {parseInt(wins, 10) === 1 ? "win" : "wins"}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.points, { color: colors.foreground }]}>
          {points}
        </Text>
        <Text
          style={[styles.pointsLabel, { color: colors.mutedForeground }]}
        >
          PTS
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 16,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.6,
  },
  tabs: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  tabText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  loadingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  pos: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    width: 26,
    textAlign: "center",
  },
  stripe: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  primary: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  secondary: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    marginTop: 2,
  },
  right: {
    alignItems: "flex-end",
  },
  points: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  pointsLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 2,
  },
  empty: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    marginTop: 60,
  },
});
