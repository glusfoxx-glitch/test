# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## F1 Mobile App (V4 - pro édition)

V4 ajoute classements live, stats de saison, notifications de session,
et une modal podium animée à l'ouverture quand un nouveau GP est terminé.

- **API V4 endpoints** (`artifacts/api-server/src/routes/f1.ts`):
  - `GET /api/f1/standings/drivers` — classement pilotes Jolpica enrichi avec
    `photoUrl` (OpenF1, hotlink media.formula1.com), `wins`, `nationality`.
  - `GET /api/f1/standings/constructors` — classement écuries.
  - `GET /api/f1/stats` — résumé saison: leader pilotes/écuries avec écart, prochain GP,
    courses restantes, vainqueurs uniques, points distribués.
  - `GET /api/f1/podium/latest` — dernier podium course OU qualif (le plus récent).
    Inclut `key` stable (`<gpId>-<type>`), `gapToLeader` ou `bestLap` selon le type.
  - `GET /api/f1/upcoming-sessions?days=14` — sessions à venir pour planning notifs.
- **OpenF1** (`src/lib/openf1.ts`): `https://api.openf1.org/v1/drivers?session_key=latest`,
  match par `name_acronym` puis `driver_number`. Photos ~150KB hotlinkables.
- **Modal podium** (`components/PodiumCelebration.tsx` + `PodiumGate.tsx`):
  - Auto-trigger via `PodiumGate` monté dans `app/_layout.tsx`. Compare `data.key` au
    dernier vu en AsyncStorage (`@f1.lastSeenPodiumKey`).
  - Confettis SVG, bannière dorée vainqueur, podium 3 marches animées
    (Reanimated `withSpring/withTiming/withDelay`), photos officielles, haptics succès.
  - Backdrop: `position: 'absolute'` + width/height 100% + minHeight = SCREEN_H pour
    couvrir l'écran sur web (Modal RN-Web ne respecte pas `flex: 1`).
- **Notifications** (`lib/notifications.ts`): `expo-notifications` planifie
  start (date) + end (date+90min) pour chaque session des 14 prochains jours.
  Toggle dans `/stats`. AsyncStorage flag `@f1.notifEnabled`. Re-planifié au boot
  si activé. Pas dispo sur web (message d'info affiché).
- **Tabs** (`app/(tabs)/_layout.tsx`): 3 tabs avec NativeTabs (iOS 26) ou ClassicTabs
  fallback — Grands Prix (`index`), Classements (`standings`), Stats (`stats`).
  SF Symbols sur iOS, Feather sinon.

## F1 Mobile App (V3 - live)

- **Mobile**: Expo Router app at `artifacts/mobile/`. Dark theme, French UI, Inter fonts.
- **API**: Express 5 at `artifacts/api-server/` proxies the public Jolpica F1 API
  (`https://api.jolpi.ca/ergast/f1`, no key) via `src/lib/jolpica.ts` with in-memory
  caching (1h for season schedule, 5min for results).
- **Endpoints**:
  - `GET /api/f1/gps` → list of 22 real 2026 GPs with `id` = circuit slug
    (e.g. `albert_park`, `monaco`), country, flag, status (completed/upcoming).
  - `GET /api/f1/gps/:id` → GP detail + sessions array (each with `date`, `time`,
    `status`, `resultsAvailable`).
  - `GET /api/f1/gps/:id/sessions/:type` → session detail with results mapped
    from Jolpica race/qualifying/sprint endpoints.
- **Sessions**: `fp1`, `fp2`, `fp3`, `sprint_quali`, `qualifying`, `sprint`, `race`.
  Sprint weekends use `fp1 → sprint_quali → sprint → qualifying → race`.
  Practice + sprint_quali have no public results endpoint → `resultsAvailable: false`.
- **Mobile auto-refresh**: React Query refetches GP list every 5 min, GP detail
  and session results every 60s, on window focus.
- **Country flags**: `https://flagcdn.com/w640/<cc>.png` (Wikipedia hotlinking
  is blocked).
