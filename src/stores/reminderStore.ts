import { useSharedValue } from 'react-native-reanimated';

// Module-level singleton — survives navigation but resets on app restart.
// Set to true when a reminder notification fires, reset to false after drinking.
let _fired = false;
const _listeners = new Set<(v: boolean) => void>();

export function setReminderFired(value: boolean) {
  _fired = value;
  _listeners.forEach((cb) => cb(value));
}

export function getReminderFired(): boolean {
  return _fired;
}

export function subscribeReminderFired(cb: (v: boolean) => void): () => void {
  _listeners.add(cb);
  return () => _listeners.delete(cb);
}
