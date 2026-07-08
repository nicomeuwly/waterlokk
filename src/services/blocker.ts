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
      overlayTitle: 'Temps de boire 💧',
      overlayText: 'Ouvre WaterLokk et bois ta dose pour reprendre la main.',
      overlayBackgroundColor: '#07314A',
      overlayTitleColor: '#FFFFFF',
      overlayTextColor: 'rgba(255,255,255,0.75)',
      overlayTitleFontSize: 22,
      overlayTextFontSize: 16,
      overlayTitleBold: true,
      overlayPadding: 36,
      notificationTitle: 'WaterLokk',
      notificationText: 'Bois ta dose pour débloquer tes apps.',
    });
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
