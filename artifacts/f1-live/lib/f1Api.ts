const BASE = "https://api.jolpi.ca/ergast/f1";

export type Session = { date: string; time?: string };

export type Race = {
  season: string;
  round: string;
  url?: string;
  raceName: string;
  Circuit: {
    circuitId: string;
    circuitName: string;
    Location: { lat?: string; long?: string; locality: string; country: string };
  };
  date: string;
  time?: string;
  FirstPractice?: Session;
  SecondPractice?: Session;
  ThirdPractice?: Session;
  Qualifying?: Session;
  Sprint?: Session;
  SprintQualifying?: Session;
};

export type Driver = {
  driverId: string;
  permanentNumber?: string;
  code?: string;
  givenName: string;
  familyName: string;
  nationality: string;
};

export type Constructor = {
  constructorId: string;
  name: string;
  nationality: string;
};

export type RaceResult = {
  number: string;
  position: string;
  positionText: string;
  points: string;
  Driver: Driver;
  Constructor: Constructor;
  grid: string;
  laps: string;
  status: string;
  Time?: { millis?: string; time: string };
  FastestLap?: {
    rank: string;
    lap: string;
    Time: { time: string };
    AverageSpeed?: { units: string; speed: string };
  };
};

export type RaceWithResults = Race & { Results: RaceResult[] };

export type DriverStanding = {
  position: string;
  positionText: string;
  points: string;
  wins: string;
  Driver: Driver;
  Constructors: Constructor[];
};

export type ConstructorStanding = {
  position: string;
  positionText: string;
  points: string;
  wins: string;
  Constructor: Constructor;
};

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`);
  if (!res.ok) throw new Error(`HTTP ${res.status} on ${path}`);
  return res.json() as Promise<T>;
}

export async function getSeasonSchedule(): Promise<Race[]> {
  const data = await fetchJson<{ MRData: { RaceTable: { Races: Race[] } } }>(
    "/current.json"
  );
  return data.MRData.RaceTable.Races;
}

export async function getNextRace(): Promise<Race | null> {
  try {
    const data = await fetchJson<{ MRData: { RaceTable: { Races: Race[] } } }>(
      "/current/next.json"
    );
    return data.MRData.RaceTable.Races[0] ?? null;
  } catch {
    return null;
  }
}

export async function getLastRaceResults(): Promise<RaceWithResults | null> {
  try {
    const data = await fetchJson<{
      MRData: { RaceTable: { Races: RaceWithResults[] } };
    }>("/current/last/results.json");
    return data.MRData.RaceTable.Races[0] ?? null;
  } catch {
    return null;
  }
}

export async function getDriverStandings(): Promise<DriverStanding[]> {
  const data = await fetchJson<{
    MRData: {
      StandingsTable: {
        StandingsLists: { DriverStandings: DriverStanding[] }[];
      };
    };
  }>("/current/driverstandings.json");
  return data.MRData.StandingsTable.StandingsLists[0]?.DriverStandings ?? [];
}

export async function getConstructorStandings(): Promise<ConstructorStanding[]> {
  const data = await fetchJson<{
    MRData: {
      StandingsTable: {
        StandingsLists: { ConstructorStandings: ConstructorStanding[] }[];
      };
    };
  }>("/current/constructorstandings.json");
  return (
    data.MRData.StandingsTable.StandingsLists[0]?.ConstructorStandings ?? []
  );
}

export function sessionDate(s: Session | undefined): Date | null {
  if (!s) return null;
  const iso = s.time ? `${s.date}T${s.time}` : `${s.date}T00:00:00Z`;
  const d = new Date(iso);
  return isNaN(d.getTime()) ? null : d;
}

export function raceStartDate(r: Race | null | undefined): Date | null {
  if (!r) return null;
  return sessionDate({ date: r.date, time: r.time });
}

export function formatCountdown(target: Date, now: Date): {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
} {
  let diff = Math.floor((target.getTime() - now.getTime()) / 1000);
  const isPast = diff <= 0;
  if (isPast) diff = Math.abs(diff);
  const days = Math.floor(diff / 86400);
  const hours = Math.floor((diff % 86400) / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return { days, hours, minutes, seconds, isPast };
}

export function pad(n: number): string {
  return n.toString().padStart(2, "0");
}

const COUNTRY_FLAGS: Record<string, string> = {
  Bahrain: "BH",
  "Saudi Arabia": "SA",
  Australia: "AU",
  Japan: "JP",
  China: "CN",
  USA: "US",
  "United States": "US",
  Italy: "IT",
  Monaco: "MC",
  Spain: "ES",
  Canada: "CA",
  Austria: "AT",
  UK: "GB",
  "United Kingdom": "GB",
  Hungary: "HU",
  Belgium: "BE",
  Netherlands: "NL",
  Azerbaijan: "AZ",
  Singapore: "SG",
  Mexico: "MX",
  Brazil: "BR",
  Qatar: "QA",
  UAE: "AE",
  "United Arab Emirates": "AE",
  France: "FR",
  Germany: "DE",
  Portugal: "PT",
  Russia: "RU",
  Turkey: "TR",
  Argentina: "AR",
};

export function countryToFlagEmoji(country: string): string {
  const code = COUNTRY_FLAGS[country];
  if (!code) return "🏁";
  return code
    .toUpperCase()
    .replace(/./g, (c) =>
      String.fromCodePoint(127397 + c.charCodeAt(0))
    );
}

export const TEAM_COLORS: Record<string, string> = {
  red_bull: "#1E40AF",
  mercedes: "#00D2BE",
  ferrari: "#DC0000",
  mclaren: "#FF8700",
  aston_martin: "#229971",
  alpine: "#0093CC",
  williams: "#005BAC",
  rb: "#6692FF",
  alphatauri: "#2B4562",
  sauber: "#52E252",
  alfa: "#900000",
  haas: "#B6BABD",
};

export function teamColor(constructorId: string): string {
  return TEAM_COLORS[constructorId] ?? "#9CA3AF";
}
