import { Router } from "express";

const router = Router();

type SessionType = "fp1" | "fp2" | "fp3" | "qualifying" | "sprint" | "race";

type GP = {
  id: string;
  round: number;
  date: string;
  name: string;
  circuit: string;
  country: string;
  countryCode: string;
};

const gps: GP[] = [
  { id: "australia",   round: 1,  date: "2026-03-08", name: "Australian GP",     circuit: "Melbourne",          country: "Australia",    countryCode: "au" },
  { id: "china",       round: 2,  date: "2026-03-15", name: "Chinese GP",        circuit: "Shanghai",           country: "China",        countryCode: "cn" },
  { id: "japan",       round: 3,  date: "2026-03-29", name: "Japanese GP",       circuit: "Suzuka",             country: "Japan",        countryCode: "jp" },
  { id: "bahrain",     round: 4,  date: "2026-04-12", name: "Bahrain GP",        circuit: "Sakhir",             country: "Bahrain",      countryCode: "bh" },
  { id: "saudi",       round: 5,  date: "2026-04-19", name: "Saudi Arabian GP",  circuit: "Jeddah",             country: "Saudi Arabia", countryCode: "sa" },
  { id: "miami",       round: 6,  date: "2026-05-03", name: "Miami GP",          circuit: "Miami",              country: "USA",          countryCode: "us" },
  { id: "imola",       round: 7,  date: "2026-05-17", name: "Emilia Romagna GP", circuit: "Imola",              country: "Italy",        countryCode: "it" },
  { id: "canada",      round: 8,  date: "2026-05-24", name: "Canadian GP",       circuit: "Montreal",           country: "Canada",       countryCode: "ca" },
  { id: "monaco",      round: 9,  date: "2026-06-07", name: "Monaco GP",         circuit: "Monte Carlo",        country: "Monaco",       countryCode: "mc" },
  { id: "spain",       round: 10, date: "2026-06-14", name: "Spanish GP",        circuit: "Barcelona",          country: "Spain",        countryCode: "es" },
  { id: "austria",     round: 11, date: "2026-06-28", name: "Austrian GP",       circuit: "Red Bull Ring",      country: "Austria",      countryCode: "at" },
  { id: "uk",          round: 12, date: "2026-07-05", name: "British GP",        circuit: "Silverstone",        country: "UK",           countryCode: "gb" },
  { id: "belgium",     round: 13, date: "2026-07-19", name: "Belgian GP",        circuit: "Spa-Francorchamps",  country: "Belgium",      countryCode: "be" },
  { id: "hungary",     round: 14, date: "2026-07-26", name: "Hungarian GP",      circuit: "Hungaroring",        country: "Hungary",      countryCode: "hu" },
  { id: "netherlands", round: 15, date: "2026-08-23", name: "Dutch GP",          circuit: "Zandvoort",          country: "Netherlands",  countryCode: "nl" },
  { id: "italy",       round: 16, date: "2026-09-06", name: "Italian GP",        circuit: "Monza",              country: "Italy",        countryCode: "it" },
  { id: "singapore",   round: 17, date: "2026-10-11", name: "Singapore GP",      circuit: "Marina Bay",         country: "Singapore",    countryCode: "sg" },
  { id: "usa",         round: 18, date: "2026-10-25", name: "United States GP",  circuit: "Austin",             country: "USA",          countryCode: "us" },
  { id: "mexico",      round: 19, date: "2026-11-01", name: "Mexico City GP",    circuit: "Hermanos Rodriguez", country: "Mexico",       countryCode: "mx" },
  { id: "brazil",      round: 20, date: "2026-11-08", name: "Brazilian GP",      circuit: "Interlagos",         country: "Brazil",       countryCode: "br" },
  { id: "abu",         round: 21, date: "2026-12-06", name: "Abu Dhabi GP",      circuit: "Yas Marina",         country: "UAE",          countryCode: "ae" },
];

const drivers = [
  { code: "VER", name: "Max Verstappen",         team: "Red Bull" },
  { code: "TSU", name: "Yuki Tsunoda",           team: "Red Bull" },
  { code: "NOR", name: "Lando Norris",           team: "McLaren" },
  { code: "PIA", name: "Oscar Piastri",          team: "McLaren" },
  { code: "LEC", name: "Charles Leclerc",        team: "Ferrari" },
  { code: "HAM", name: "Lewis Hamilton",         team: "Ferrari" },
  { code: "RUS", name: "George Russell",         team: "Mercedes" },
  { code: "ANT", name: "Andrea Kimi Antonelli",  team: "Mercedes" },
  { code: "ALO", name: "Fernando Alonso",        team: "Aston Martin" },
  { code: "STR", name: "Lance Stroll",           team: "Aston Martin" },
  { code: "GAS", name: "Pierre Gasly",           team: "Alpine" },
  { code: "DOO", name: "Jack Doohan",            team: "Alpine" },
  { code: "ALB", name: "Alexander Albon",        team: "Williams" },
  { code: "SAI", name: "Carlos Sainz",           team: "Williams" },
  { code: "LAW", name: "Liam Lawson",            team: "Racing Bulls" },
  { code: "HAD", name: "Isack Hadjar",           team: "Racing Bulls" },
  { code: "HUL", name: "Nico Hülkenberg",        team: "Sauber" },
  { code: "BOR", name: "Gabriel Bortoleto",      team: "Sauber" },
  { code: "OCO", name: "Esteban Ocon",           team: "Haas" },
  { code: "BEA", name: "Oliver Bearman",         team: "Haas" },
];

const sprintWeekends = new Set(["china", "miami", "belgium", "usa", "brazil"]);

const sessionLabels: Record<SessionType, string> = {
  fp1: "Essais Libres 1",
  fp2: "Essais Libres 2",
  fp3: "Essais Libres 3",
  qualifying: "Qualifications",
  sprint: "Sprint",
  race: "Course",
};

function sessionsForGP(id: string): { type: SessionType; label: string }[] {
  if (sprintWeekends.has(id)) {
    return (["fp1", "sprint", "qualifying", "race"] as SessionType[]).map((t) => ({
      type: t,
      label: sessionLabels[t],
    }));
  }
  return (["fp1", "fp2", "fp3", "qualifying", "race"] as SessionType[]).map((t) => ({
    type: t,
    label: sessionLabels[t],
  }));
}

function fnvHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function fmtLap(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = (totalSec - m * 60).toFixed(3);
  return `${m}:${s.padStart(6, "0")}`;
}

function fmtRaceLeader(totalSec: number): string {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec - h * 3600) / 60);
  const s = (totalSec - h * 3600 - m * 60).toFixed(3);
  return `${h}:${String(m).padStart(2, "0")}:${s.padStart(6, "0")}`;
}

function generateResults(gpId: string, type: SessionType) {
  const rand = mulberry32(fnvHash(`${gpId}:${type}`));
  const ordered = shuffle(drivers, rand);
  const tyres = ["Tendre", "Médium", "Dur"];

  if (type === "race") {
    const leaderTotal = 5400 + rand() * 1200;
    return ordered.map((d, i) => {
      const dnf = i >= 17 && rand() > 0.5;
      const lapsBehind = i >= 18 ? Math.floor(rand() * 2) + 1 : 0;
      const gapSec = i === 0 ? 0 : i * 1.4 + rand() * 5;
      let time: string;
      let gap: string;
      if (dnf) {
        time = "DNF";
        gap = "DNF";
      } else if (lapsBehind > 0) {
        time = `+${lapsBehind} tour${lapsBehind > 1 ? "s" : ""}`;
        gap = time;
      } else if (i === 0) {
        time = fmtRaceLeader(leaderTotal);
        gap = "—";
      } else {
        time = `+${gapSec.toFixed(3)}`;
        gap = time;
      }
      return {
        position: i + 1,
        driver: d.name,
        driverCode: d.code,
        team: d.team,
        time,
        gap,
        tyre: tyres[Math.floor(rand() * tyres.length)],
      };
    });
  }

  const baseLap = (type === "qualifying" ? 75 : 78) + rand() * 25;
  return ordered.map((d, i) => {
    const delta = i === 0 ? 0 : i * 0.17 + rand() * 0.45;
    return {
      position: i + 1,
      driver: d.name,
      driverCode: d.code,
      team: d.team,
      time: fmtLap(baseLap + delta),
      gap: i === 0 ? "—" : `+${delta.toFixed(3)}`,
      tyre: type === "sprint" ? tyres[Math.floor(rand() * tyres.length)] : undefined,
    };
  });
}

function isCompleted(date: string): boolean {
  return new Date(date) <= new Date();
}

function decorate(gp: GP) {
  return {
    ...gp,
    image: `https://flagcdn.com/w640/${gp.countryCode}.png`,
    status: isCompleted(gp.date) ? "completed" : "upcoming",
  };
}

router.get("/gps", (_req, res) => {
  res.json(gps.map(decorate));
});

router.get("/gps/:id", (req, res) => {
  const gp = gps.find((g) => g.id === req.params.id);
  if (!gp) {
    res.json(null);
    return;
  }
  const completed = isCompleted(gp.date);
  res.json({
    ...decorate(gp),
    sessions: sessionsForGP(gp.id).map((s) => ({
      ...s,
      status: completed ? "completed" : "upcoming",
    })),
  });
});

router.get("/gps/:id/sessions/:type", (req, res) => {
  const gp = gps.find((g) => g.id === req.params.id);
  if (!gp) {
    res.json(null);
    return;
  }
  const session = sessionsForGP(gp.id).find((s) => s.type === req.params.type);
  if (!session) {
    res.json(null);
    return;
  }
  const completed = isCompleted(gp.date);
  res.json({
    ...session,
    gpId: gp.id,
    gpName: gp.name,
    countryCode: gp.countryCode,
    status: completed ? "completed" : "upcoming",
    results: completed ? generateResults(gp.id, session.type) : [],
  });
});

export default router;
