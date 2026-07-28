/**
 * Wrapper around expo-app-blocker.
 *
 * expo-app-blocker uses native modules that are unavailable on the iOS
 * simulator (Screen Time APIs require a physical device). Every public
 * function in this file is wrapped in a try/catch so the rest of the app
 * continues to work during simulator development.
 */
import { Platform } from 'react-native';

// Lazy-load the native module so a missing native bridge (simulator) doesn't
// crash the JS bundle at import time.
function getBlocker() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require('expo-app-blocker') as typeof import('expo-app-blocker');
}

// ─── Permission helpers ───────────────────────────────────────────────────────

export async function getBlockerPermissionStatus(): Promise<{
  allGranted: boolean;
  needsOverlay?: boolean;
  needsUsageStats?: boolean;
}> {
  try {
    const status = await getBlocker().getPermissionStatus();
    if (Platform.OS === 'android') {
      const d = status.details as { overlay: boolean; usageStats: boolean };
      return { allGranted: status.allGranted, needsOverlay: !d.overlay, needsUsageStats: !d.usageStats };
    }
    return { allGranted: status.allGranted };
  } catch {
    return { allGranted: false };
  }
}

export async function requestBlockerPermissions(): Promise<boolean> {
  try {
    const status = await getBlocker().requestPermissions();
    return status.allGranted;
  } catch {
    return false;
  }
}

export function openBlockerOverlaySettings(): void {
  try { getBlocker().openOverlaySettings(); } catch {}
}

export function openBlockerUsageStatsSettings(): void {
  try { getBlocker().openUsageStatsSettings(); } catch {}
}

// ─── Android overlay config ───────────────────────────────────────────────────

function setupAndroidOverlay(): void {
  try {
    getBlocker().configureAndroid({
      overlayTitle: "À l'eau, c'est l'heure 💧",
      overlayText: 'Ouvre WaterLokk et bois ta dose pour reprendre la main.',
      overlayBackgroundColor: '#07314A',
      overlayTitleColor: '#FFFFFF',
      overlayTextColor: 'rgba(255,255,255,0.75)',
      overlayTitleFontSize: 22,
      overlayTextFontSize: 16,
      overlayTitleBold: true,
      overlayPadding: 36,
      notificationTitle: 'WaterLokk',
      notificationText: 'Ta dose t’attend. Bois pour débloquer tes apps.',
    });
  } catch {}
}

// ─── iOS app selection & persistent block window ─────────────────────────────
//
// iOS never runs JS when a background notification fires, so "activate the
// lock on notification receipt" cannot work. The reliable model is inverted:
// the selected apps are shielded natively during the whole active window
// (DeviceActivity schedule), and drinking grants a temporary unlock until the
// next reminder — the shield then re-applies natively, app running or not.

/**
 * Present the system FamilyActivityPicker and persist the selection as the
 * block configuration, scoped to the active window [wakeHour, sleepHour].
 * Returns the number of selected items (0 = user picked nothing).
 */
export async function pickAndConfigureBlockedApps(wakeHour: number, sleepHour: number): Promise<number> {
  if (Platform.OS !== 'ios') return 0;
  try {
    const b = getBlocker();
    const items = await b.presentFamilyActivityPicker();
    if (items.length === 0) return 0;
    await b.setBlockConfiguration({
      blockedItems: items,
      isActive: true,
      schedule: {
        intervalStart: wakeHour,
        intervalEnd: sleepHour,
        repeats: true,
        warningTime: 5,
      },
    });
    return items.length;
  } catch {
    return 0;
  }
}

/** Number of apps/categories currently configured for blocking (iOS). */
export function getBlockedItemsCount(): number {
  if (Platform.OS !== 'ios') return 0;
  try {
    return getBlocker().getBlockConfiguration()?.blockedItems.length ?? 0;
  } catch {
    return 0;
  }
}

/** Re-scope the existing block configuration when the active window changes. */
export async function updateBlockerSchedule(wakeHour: number, sleepHour: number): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    const b = getBlocker();
    const config = b.getBlockConfiguration();
    if (!config || config.blockedItems.length === 0) return;
    await b.setBlockConfiguration({
      ...config,
      schedule: {
        intervalStart: wakeHour,
        intervalEnd: sleepHour,
        repeats: true,
        warningTime: 5,
      },
    });
  } catch {}
}

/** Suspend all blocking (entitlement lapsed) without losing the selection. */
export async function suspendBlocking(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    const b = getBlocker();
    const config = b.getBlockConfiguration();
    if (!config) return;
    await b.setBlockConfiguration({ ...config, isActive: false });
  } catch {}
}

/** Resume blocking with the stored selection (entitlement regained). */
export async function resumeBlocking(): Promise<void> {
  if (Platform.OS !== 'ios') return;
  try {
    const b = getBlocker();
    const config = b.getBlockConfiguration();
    if (!config || config.blockedItems.length === 0) return;
    await b.setBlockConfiguration({ ...config, isActive: true });
  } catch {}
}

// ─── Lock / unlock ────────────────────────────────────────────────────────────

/**
 * Activate the blocker when a reminder fires.
 * Android: configure overlay + start monitoring service.
 * iOS: re-activate the stored Screen Time shield configuration.
 */
export async function activateLock(): Promise<void> {
  try {
    const b = getBlocker();
    if (Platform.OS === 'android') {
      setupAndroidOverlay();
      b.startMonitoring();
    } else {
      const config = b.getBlockConfiguration();
      if (config) {
        await b.setBlockConfiguration({ ...config, isActive: true });
      }
    }
  } catch {}
}

/**
 * Whether the iOS shield is already applied.
 *
 * Used to avoid re-activating an already-active shield: each activation makes
 * the native extension post its "Boire ma dose" bridge notification, which
 * would double up with the hydration reminder that triggered it.
 * Android has no equivalent stored configuration — the monitoring service is
 * idempotent there, so this reports false and callers just re-activate.
 */
export function isLockActive(): boolean {
  if (Platform.OS !== 'ios') return false;
  try {
    return getBlocker().getBlockConfiguration()?.isActive ?? false;
  } catch {
    return false;
  }
}

/**
 * Deactivate the blocker after the user drinks.
 * Uses temporaryUnlock so the next reminder automatically re-activates.
 */
export async function temporarilyUnlockAfterDrinking(durationMinutes = 60): Promise<void> {
  try {
    await getBlocker().temporaryUnlock(durationMinutes);
  } catch {}
}

/**
 * Immediately re-lock (e.g. user closes unlock screen without drinking).
 */
export async function relockImmediately(): Promise<void> {
  try {
    await getBlocker().relockApps();
  } catch {}
}

// ─── iOS shield unlock listener ───────────────────────────────────────────────

/**
 * Listen for the iOS Screen Time shield "Unlock" button tap.
 * Returns a cleanup function.
 */
export function addShieldUnlockListener(handler: () => void): () => void {
  if (Platform.OS !== 'ios') return () => {};
  try {
    const sub = getBlocker().addPendingUnlockListener(handler);
    return () => sub?.remove();
  } catch {
    return () => {};
  }
}

/**
 * Check if the shield "Unlock" button was tapped while the app was backgrounded.
 * Clears the flag after reading.
 */
export function consumePendingUnlock(): boolean {
  if (Platform.OS !== 'ios') return false;
  try {
    return getBlocker().checkAndClearPendingUnlock();
  } catch {
    return false;
  }
}

// ─── Android deep-link parsing ────────────────────────────────────────────────

/**
 * Parse the deep-link emitted by the Android blocker when it intercepts an app:
 * `waterlokk://blocked?app=AppName&package=com.x.y&reason=opened`
 */
export function parseBlockerDeepLink(url: string): {
  appName: string;
  packageName: string;
  reason: string;
} | null {
  try {
    const u = new URL(url);
    if (u.host !== 'blocked') return null;
    return {
      appName: u.searchParams.get('app') ?? '',
      packageName: u.searchParams.get('package') ?? '',
      reason: u.searchParams.get('reason') ?? '',
    };
  } catch {
    return null;
  }
}
