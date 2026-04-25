type DriverInfo = {
  number: number;
  acronym: string;
  fullName: string;
  team: string;
  teamColour: string;
  headshotUrl: string;
};

type CacheEntry = { data: Map<string, DriverInfo>; expiresAt: number };
let cache: CacheEntry | null = null;

const ONE_HOUR = 60 * 60 * 1000;

async function load(): Promise<Map<string, DriverInfo>> {
  const now = Date.now();
  if (cache && cache.expiresAt > now) return cache.data;

  try {
    const res = await fetch(
      "https://api.openf1.org/v1/drivers?session_key=latest",
      { headers: { "User-Agent": "F1Boilerplate/4.0" } },
    );
    if (!res.ok) throw new Error(`OpenF1 ${res.status}`);
    const rows = (await res.json()) as Array<{
      driver_number: number;
      name_acronym: string;
      full_name: string;
      team_name: string;
      team_colour: string;
      headshot_url: string;
    }>;

    const map = new Map<string, DriverInfo>();
    for (const r of rows) {
      if (!r.driver_number || !r.name_acronym) continue;
      const info: DriverInfo = {
        number: r.driver_number,
        acronym: r.name_acronym,
        fullName: r.full_name,
        team: r.team_name,
        teamColour: r.team_colour,
        headshotUrl: r.headshot_url,
      };
      map.set(r.name_acronym, info);
      map.set(String(r.driver_number), info);
    }
    cache = { data: map, expiresAt: now + ONE_HOUR };
    return map;
  } catch (err) {
    if (cache) return cache.data;
    return new Map();
  }
}

export async function driverPhoto(
  acronym?: string,
  number?: string,
): Promise<string | undefined> {
  if (!acronym && !number) return undefined;
  const map = await load();
  const info =
    (acronym ? map.get(acronym) : undefined) ??
    (number ? map.get(number) : undefined);
  return info?.headshotUrl;
}

export async function driverInfo(
  acronym?: string,
  number?: string,
): Promise<DriverInfo | undefined> {
  if (!acronym && !number) return undefined;
  const map = await load();
  return (
    (acronym ? map.get(acronym) : undefined) ??
    (number ? map.get(number) : undefined)
  );
}
