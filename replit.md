# EcoHoops

A TeamSnap-style mobile app for EcoHoops basketball. Parents get a single hub to manage their children's basketball schedules, view team rosters, RSVP to events, and read coach announcements. Coaches/admins can create teams, manage schedules, and post announcements.

## Run & Operate

- `pnpm --filter @workspace/mobile run dev` — run the Expo dev server (mobile app)
- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Mobile: React Native + Expo (SDK 54), Expo Router v6 (file-based routing)
- API: Express 5 (in `artifacts/api-server`)
- DB: PostgreSQL + Drizzle ORM (ready but not yet connected to mobile)
- Mobile data: AsyncStorage (local, per-device — see tech debt)
- Auth: AsyncStorage (local — see tech debt)

## Where things live

- `artifacts/mobile/` — Expo mobile app
  - `app/` — Expo Router screens (file-based routing)
  - `app/(auth)/` — Login and Register screens
  - `app/(tabs)/` — Main tab screens: Home, Schedule, Team, Profile
  - `app/admin/` — Coach admin panel: create events, post announcements
  - `context/AuthContext.tsx` — Auth state, login/logout/register, demo data seeding
  - `context/AppContext.tsx` — App data: teams, players, events, announcements, RSVPs
  - `components/EventCard.tsx` — Event card with RSVP toggle
  - `components/AnnouncementCard.tsx` — Announcement card
  - `components/PlayerSelector.tsx` — Player switcher for multi-child parents
  - `constants/colors.ts` — EcoHoops brand palette (dark navy + basketball orange)
- `artifacts/api-server/` — Express backend (ready for backend features)
- `lib/api-spec/openapi.yaml` — API contract source of truth

## Demo Accounts

- **Parent:** parent@ecohoops.ca / demo123 (Sarah Johnson, 2 kids on different teams)
- **Coach/Admin:** admin@ecohoops.ca / demo123 (Coach David Park)

## Architecture decisions

- AsyncStorage-first: All data is local to each device. This lets the app work offline and without a backend, but means data isn't shared across devices. The next step is connecting to the Express + PostgreSQL backend.
- Dark theme default: Matches the ecohoops.ca visual identity (dark navy #060A10 with basketball orange #F97316 accents).
- NativeTabs + liquid glass: Tab bar uses `expo-router/unstable-native-tabs` on iOS 26+ for the liquid glass effect, falls back to classic BlurView tabs on older iOS/Android/web.
- No server-side auth yet: Auth is local-only via AsyncStorage. For multi-user functionality, this needs to move to the API server.

## Product

- **Parent Dashboard:** Greeting, player selector (if multiple kids), team banner, upcoming events, recent announcements
- **Schedule:** Full event list with RSVP toggle (Going / Maybe / Can't Go)
- **Team:** Roster with jersey numbers and positions, coach card
- **Profile:** User info, linked players, sign out, admin panel access (coaches only)
- **Admin Panel:** Stats overview, create event (with team/type picker), post announcements

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- AsyncStorage data is seeded once per device on first launch (checked with `eco_app_seeded` key). To reset demo data, clear AsyncStorage.
- The `(auth)` and `(tabs)` routing groups are in `app/(auth)/` and `app/(tabs)/`. The auth redirect logic is in `app/_layout.tsx` using `useSegments()`.
- Tab icons use `SymbolView` (SF Symbols) on iOS and `Feather`/`Ionicons` from `@expo/vector-icons` on Android/web.
- Date format for events: always `YYYY-MM-DD` strings stored in AsyncStorage. Parse with `new Date(y, m-1, d)` (not `new Date(isoString)`) to avoid timezone shifts.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `expo` skill for Expo-specific patterns and pitfalls
