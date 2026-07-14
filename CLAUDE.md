# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

WaterLokk is a local-first hydration reminder app (iOS + Android) built with Expo. The
differentiator is not water tracking (saturated market) but a soft-block "unlock ritual":
notifications fire at intervals, and the user must pass through a full-screen `/unlock` modal —
answer how they feel, get a computed water dose, confirm they drank — before the app is usable
again. Monetization is a 7-day free trial then a subscription (RevenueCat), gated on RevenueCat
entitlements only, never a local flag.

The original French product/implementation plan is at `../PLAN_IMPLEMENTATION_Waterlokk.md`
(one level up from this directory) — read it for the full rationale behind phased decisions if
changing product behavior, not just code structure.

Expo docs have changed recently — check the versioned docs at
https://docs.expo.dev/versions/v56.0.0/ before writing code against an unfamiliar Expo/EAS API.

## Commands

```bash
npm run ios              # expo run:ios (development build required — see below)
npm run android           # expo run:android
npm start                 # expo start
npm run web                # expo start --web

npm run typecheck          # tsc --noEmit
npm run lint                # expo lint
npm test                    # jest (unit tests, src/core/ only)
npm run test:coverage        # jest --coverage
```

Run a single test file: `npx jest src/core/__tests__/dose.test.ts`.
Run a single test case: `npx jest -t "test name substring"`.

There is no `eas.json` yet in this repo — EAS build/submit config has not been set up.

**RevenueCat and full notification behavior do not work in Expo Go.** Use a development build
(`npm run ios` / `npm run android`) for anything touching purchases or the blocker/notification
flow — Expo Go mocks `react-native-purchases` into a no-op preview mode.

## Architecture

### The `src/core/` boundary is load-bearing

`src/core/` (`hydration.ts`, `dose.ts`, `types.ts`) is pure, dependency-free TypeScript — no
`react`, `react-native`, `expo-*`, or `src/data/` imports. It is the tested, deterministic engine
behind the two numbers the whole product hinges on:

- `calculerObjectifQuotidien(poidsKg)` — daily goal in mL (weight × 33 mL/kg, clamped
  1500–4000, rounded to 100 mL).
- `calculerDose(params)` — the dose shown at unlock time, derived from mL remaining, reminders
  left before the end of the active window, a "how do you feel" multiplier
  (`ok`/`chaud`/`tres_soif`), and an optional temperature multiplier. All magic numbers are named,
  exported constants (`MULT_RESSENTI`, `TEMP_SEUIL_C`, `DOSE_MIN_ML`, etc.) — never inline them.

Functions here take `Date` as a parameter; they never call `new Date()` internally, which is what
keeps them unit-testable. Jest only runs against `src/core/**` (see `testMatch` in
`package.json`) — new business logic belongs here, covered by tests in `src/core/__tests__/`, not
inline in a component.

### Data flow

- `src/data/db.ts` — `expo-sqlite` init with an in-code, versioned migration list (`MIGRATIONS`
  array + `schema_version` table). Add new migrations by appending to the array; never edit a
  migration already shipped. All queries are parameterized (no string-built SQL).
- `src/data/entries.ts` / `settings.ts` — typed repositories over that database.
- `src/stores/reminderStore.ts` — in-app reminder/schedule state.

### Services (native integrations, each with a fallback)

- `src/services/notifications.ts` — schedules/cancels local reminders, owns the Android
  notification channel (must exist at startup or notifications are silently dropped) and the
  foreground `setNotificationHandler` (iOS). Tapping a notification routes to `/unlock`.
- `src/services/weather.ts` — Open-Meteo lookup via `expo-location` coordinates. Never on the
  critical unlock path: on failure/denied permission it returns `null` and dose calculation falls
  back to `multTemp = 1.0`.
- `src/services/purchases.ts` — thin RevenueCat wrapper (`initPurchases`, `isPremium`,
  `purchaseMonthly`/`purchaseYearly`, `restorePurchases`, `addCustomerInfoListener`).
  `ENTITLEMENT_ID = 'WaterLokk Premium'` (the dashboard identifier — it can't be renamed there);
  products are `monthly_premium` / `yearly_premium`. Premium status
  is always read from `CustomerInfo.entitlements.active[ENTITLEMENT_ID]` — never cache it as a
  standalone boolean that could drift from RevenueCat's state.
- `src/services/blocker.ts` — wraps `expo-app-blocker` (iOS Family Controls / Screen Time API) for
  actual app-blocking during the reminder window, beyond the original soft-block-only MVP scope.
  Permission is requested from `onboarding/screen-time`, not on launch; `useBlocker.ts`
  (`useBlockerSetup`) wires the shield "Unlock" tap (foreground listener + deferred tap via
  `Linking` events on cold start) to `router.push('/unlock')`.

### Providers and root layout

`src/app/_layout.tsx` nests `DatabaseProvider` → `RevenueCatProvider` → app content, and only
hides the splash screen once both the DB and fonts have loaded. `useNotificationRouter` and
`useBlockerSetup` are wired at the root so notification taps and shield unlocks work regardless of
which screen is active. `/unlock` is a `fullScreenModal`; `/add-water` is a `formSheet`.

### Routing (Expo Router, file-based, all under `src/app/`)

- `index.tsx` — redirect to onboarding or `(app)/home` based on persisted state.
- `onboarding/` — ordered flow: welcome → weight → schedule → interval → screen-time →
  notifications-prime → notifications-recover → goal-reveal → paywall. The two-screen
  notification permission flow (`notifications-prime.tsx` then `notifications-recover.tsx`) is
  deliberate: the real `requestPermissionsAsync()` system prompt is deferred to an explicit tap so
  a user who says "later" on the first screen can still grant it on the second — iOS only shows
  that prompt once, so firing it too early on a low-intent screen burns it permanently. Always
  check `getPermissionsAsync().canAskAgain` before requesting again; if `false`, deep-link to
  `Linking.openSettings()` instead of calling `requestPermissionsAsync()` again (it silently no-ops).
- `(app)/` — main tab group: `home.tsx` (rising water-level graphic, streak, quick-add),
  `history.tsx`, `settings.tsx` (editing schedule/interval reprograms notifications).
- `unlock.tsx` — the core differentiator screen: full-screen, no back button, single "how do you
  feel" question, computed dose via `core/dose.ts`, "I drank it" writes an entry with
  `source: 'unlock'`.
- `add-water.tsx` — manual entry (presets + free input), writes `source: 'manual'`.

## Conventions

- TypeScript strict mode is on (`tsconfig.json`); `src/core/__tests__` is excluded from the main
  `tsc` project (it has its own `tsconfig.json` for ts-jest).
- Path alias `@/*` → `src/*`, `@/assets/*` → `assets/*`.
- CNG (Continuous Native Generation): `ios/` and `android/` are not meant to be treated as
  hand-edited source — native config changes go through `app.config.ts` and config plugins, not
  direct edits to the generated native projects.
- Only public RevenueCat SDK keys belong in `.env` (`REVENUE_CAT_API_KEY`,
  `REVENUE_CAT_ANDROID_KEY`) — never a secret/REST key.
