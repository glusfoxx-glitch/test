# F1 Live

Mobile-first Expo app showing near-live Formula 1 data: next race countdown, weekend schedule, latest race results, driver/constructor standings, and the full season calendar.

## Stack
- Expo (React Native + react-native-web) with expo-router
- TanStack Query (auto-refresh every 30s, refetch on focus / reconnect)
- Free Ergast API mirror: `https://api.jolpi.ca/ergast/f1`
- @expo-google-fonts/inter for typography
- Dark F1 theme — `#E10600` primary on `#0A0A0F` background

## Structure
```
artifacts/f1-live/
  app/
    _layout.tsx              # QueryClient, fonts, providers
    (tabs)/
      _layout.tsx            # 3-tab navigation
      index.tsx              # Race: next race + countdown + last results
      standings.tsx          # Drivers / Teams standings
      schedule.tsx           # Full season calendar
  lib/f1Api.ts               # Ergast fetchers, team colors, flag emojis
  constants/colors.ts        # Dark theme tokens
  hooks/useColors.ts         # Theme accessor
```

## Workflow
- `artifacts/f1-live: expo` — runs `pnpm --filter @workspace/f1-live run dev`
- Port `22584`, preview path `/`

## Notes
- Free Replit tier — single artifact only.
- No backend, no DB, no API keys (public Ergast mirror).
- Auto-updating: 30s polling + pull-to-refresh on every screen.
