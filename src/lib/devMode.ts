// Dev-only escape hatches, enabled via EXPO_PUBLIC_DEV_MODE=true in .env.
// EXPO_PUBLIC_* vars are inlined at bundle time — restart the bundler after
// changing the value.
// The __DEV__ guard is the release safety: even if the .env flag ships by
// mistake, DEV_MODE is always false in Release/TestFlight/App Store builds.
export const DEV_MODE =
  __DEV__ &&
  (process.env.EXPO_PUBLIC_DEV_MODE === 'true' || process.env.EXPO_PUBLIC_DEV_MODE === '1');
