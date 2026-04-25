import { Router } from "express";

import {
  countryCode,
  fetchQualifyingResults,
  fetchRace,
  fetchRaceResults,
  fetchSeason,
  fetchSprintResults,
  type JolpicaRace,
  type JolpicaResultRow,
  type SessionSlot,
} from "../lib/jolpica.js";

const router = Router();

type SessionType =
  | "fp1"
  | "fp2"
  | "fp3"
  | "sprint_quali"
  | "qualifying"
  | "sprint"
  | "race";

const SESSION_LABELS: Record<SessionType, string> = {
  fp1: "Essais Libres 1",
  fp2: "Essais Libres 2",
  fp3: "Essais Libres 3",
  sprint_quali: "Sprint Shootout",
  qualifying: "Qualifications",
  sprint: "Sprint",
  race: "Course",
};

const RESULTS_AVAILABLE: Record<SessionType, boolean> = {
  fp1: false,
  fp2: false,
  fp3: false,
  sprint_quali: false,
  qualifying: true,
  sprint: true,
  race: true,
};

function slotIso(slot?: SessionSlot): string | undefined {
  if (!slot) return undefined;
  return slot.time ? `${slot.date}T${slot.time}` : slot.date;
}

function isPast(iso?: string): boolean {
  if (!iso) return false;
  return new Date(iso) <= new Date();
}

function sessionsForRace(race: JolpicaRace): {
  type: SessionType;
  slot?: SessionSlot;
}[] {
  const isSprint = !!race.Sprint;
  if (isSprint) {
    return [
      { type: "fp1", slot: race.FirstPractice },
      { type: "sprint_quali", slot: race.SprintQualifying ?? race.SecondPractice },
      { type: "sprint", slot: race.Sprint },
      { type: "qualifying", slot: race.Qualifying },
      { type: "race", slot: { date: race.date, time: race.time } },
    ];
  }
  return [
    { type: "fp1", slot: race.FirstPractice },
    { type: "fp2", slot: race.SecondPractice },
    { type: "fp3", slot: race.ThirdPractice },
    { type: "qualifying", slot: race.Qualifying },
    { type: "race", slot: { date: race.date, time: race.time } },
  ];
}

function decorate(race: JolpicaRace) {
  const cc = countryCode(race.Circuit.Location.country);
  return {
    id: race.Circuit.circuitId,
    round: parseInt(race.round, 10),
    date: race.date,
    time: race.time,
    name: race.raceName,
    circuit: race.Circuit.circuitName,
    locality: race.Circuit.Location.locality,
    country: race.Circuit.Location.country,
    countryCode: cc,
    image: `https://flagcdn.com/w640/${cc}.png`,
    status: isPast(slotIso({ date: race.date, time: race.time }))
      ? ("completed" as const)
      : ("upcoming" as const),
  };
}

router.get("/gps", async (_req, res, next) => {
  try {
    const races = await fetchSeason();
    res.json(races.map(decorate));
  } catch (err) {
    next(err);
  }
});

router.get("/gps/:id", async (req, res, next) => {
  try {
    const races = await fetchSeason();
    const race = races.find((r) => r.Circuit.circuitId === req.params.id);
    if (!race) {
      res.json(null);
      return;
    }
    res.json({
      ...decorate(race),
      sessions: sessionsForRace(race).map((s) => {
        const iso = slotIso(s.slot);
        return {
          type: s.type,
          label: SESSION_LABELS[s.type],
          date: s.slot?.date,
          time: s.slot?.time,
          status: isPast(iso) ? "completed" : "upcoming",
          resultsAvailable: RESULTS_AVAILABLE[s.type],
        };
      }),
    });
  } catch (err) {
    next(err);
  }
});

function parseLap(s: string): number | null {
  const m = s.match(/^(?:(\d+):)?(\d+)\.(\d+)$/);
  if (!m) return null;
  const min = m[1] ? parseInt(m[1], 10) : 0;
  const sec = parseInt(m[2], 10);
  const ms = parseInt(m[3].padEnd(3, "0").slice(0, 3), 10);
  return min * 60 + sec + ms / 1000;
}

function bestQualiTime(r: JolpicaResultRow): string {
  return r.Q3 || r.Q2 || r.Q1 || "—";
}

function fmtSec(seconds: number): string {
  return `+${seconds.toFixed(3)}`;
}

function mapRaceResults(rows: JolpicaResultRow[]) {
  return rows.map((r) => {
    const pos = parseInt(r.position, 10);
    const status = r.status ?? "";
    const isClassified = !!r.Time;
    let time: string;
    let gap: string;
    if (pos === 1 && r.Time) {
      time = r.Time.time;
      gap = "—";
    } else if (isClassified && r.Time) {
      time = r.Time.time;
      gap = r.Time.time;
    } else {
      time = status || "—";
      gap = status || "—";
    }
    return {
      position: pos,
      driver: `${r.Driver.givenName} ${r.Driver.familyName}`,
      driverCode: r.Driver.code ?? r.Driver.familyName.slice(0, 3).toUpperCase(),
      team: r.Constructor.name,
      time,
      gap,
    };
  });
}

function mapQualiResults(rows: JolpicaResultRow[]) {
  const leaderTime = rows[0] ? parseLap(bestQualiTime(rows[0])) : null;
  return rows.map((r) => {
    const t = bestQualiTime(r);
    const tSec = parseLap(t);
    let gap = "—";
    if (parseInt(r.position, 10) > 1 && tSec != null && leaderTime != null) {
      gap = fmtSec(tSec - leaderTime);
    }
    return {
      position: parseInt(r.position, 10),
      driver: `${r.Driver.givenName} ${r.Driver.familyName}`,
      driverCode: r.Driver.code ?? r.Driver.familyName.slice(0, 3).toUpperCase(),
      team: r.Constructor.name,
      time: t,
      gap,
    };
  });
}

router.get("/gps/:id/sessions/:type", async (req, res, next) => {
  try {
    const type = req.params.type as SessionType;
    if (!(type in SESSION_LABELS)) {
      res.status(404).json(null);
      return;
    }
    const races = await fetchSeason();
    const race = races.find((r) => r.Circuit.circuitId === req.params.id);
    if (!race) {
      res.json(null);
      return;
    }
    const sessions = sessionsForRace(race);
    const session = sessions.find((s) => s.type === type);
    if (!session) {
      res.json(null);
      return;
    }
    const iso = slotIso(session.slot);
    const completed = isPast(iso);

    const base = {
      type,
      label: SESSION_LABELS[type],
      gpId: race.Circuit.circuitId,
      gpName: race.raceName,
      countryCode: countryCode(race.Circuit.Location.country),
      status: completed ? "completed" : "upcoming",
      resultsAvailable: RESULTS_AVAILABLE[type],
      date: session.slot?.date,
      time: session.slot?.time,
    };

    if (!completed || !RESULTS_AVAILABLE[type]) {
      res.json({ ...base, results: [] });
      return;
    }

    let rows: JolpicaResultRow[] = [];
    if (type === "race") rows = await fetchRaceResults(race.round);
    else if (type === "qualifying")
      rows = await fetchQualifyingResults(race.round);
    else if (type === "sprint") rows = await fetchSprintResults(race.round);

    const results =
      type === "race" || type === "sprint"
        ? mapRaceResults(rows)
        : mapQualiResults(rows);

    res.json({ ...base, results });
  } catch (err) {
    next(err);
  }
});

// Re-export so it's tree-shaken alongside helper used in tests if any
export { fetchRace };
export default router;
