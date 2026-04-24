export const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}`
  : "";

export type SessionType =
  | "fp1"
  | "fp2"
  | "fp3"
  | "qualifying"
  | "sprint"
  | "race";

export type GPSummary = {
  id: string;
  round: number;
  date: string;
  name: string;
  circuit: string;
  country: string;
  countryCode: string;
  image: string;
  status: "completed" | "upcoming";
};

export type GPSession = {
  type: SessionType;
  label: string;
  status: "completed" | "upcoming";
};

export type GPDetail = GPSummary & {
  sessions: GPSession[];
};

export type SessionResult = {
  position: number;
  driver: string;
  driverCode: string;
  team: string;
  time: string;
  gap: string;
  tyre?: string;
};

export type SessionDetail = {
  type: SessionType;
  label: string;
  gpId: string;
  gpName: string;
  countryCode: string;
  status: "completed" | "upcoming";
  results: SessionResult[];
};

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`Erreur ${res.status}`);
  return res.json() as Promise<T>;
}

export const fetchGrandsPrix = () => getJson<GPSummary[]>("/api/f1/gps");

export const fetchGrandPrix = (id: string) =>
  getJson<GPDetail | null>(`/api/f1/gps/${id}`);

export const fetchSession = (id: string, type: SessionType) =>
  getJson<SessionDetail | null>(`/api/f1/gps/${id}/sessions/${type}`);

const TEAM_COLORS: Record<string, string> = {
  "Red Bull": "#1E40AF",
  McLaren: "#F97316",
  Ferrari: "#DC2626",
  Mercedes: "#14B8A6",
  "Aston Martin": "#0F766E",
  Alpine: "#2563EB",
  Williams: "#0EA5E9",
  "Racing Bulls": "#1D4ED8",
  Sauber: "#16A34A",
  Haas: "#A1A1AA",
};

export function teamColor(team: string): string {
  return TEAM_COLORS[team] ?? "#71717A";
}

const MONTHS_FR = [
  "janv.", "févr.", "mars", "avr.", "mai", "juin",
  "juil.", "août", "sept.", "oct.", "nov.", "déc.",
];

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_FR[d.getMonth()]}`;
}

export function formatDateLong(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_FR[d.getMonth()]} ${d.getFullYear()}`;
}
