import { useEffect } from 'react';
import { Platform, Linking, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import {
  getBlockerPermissionStatus,
  activateLock,
  isLockActive,
  temporarilyUnlockAfterDrinking,
  addShieldUnlockListener,
  consumePendingUnlock,
  openBlockerOverlaySettings,
  openBlockerUsageStatsSettings,
  syncShieldStrings,
} from '@/services/blocker';

/**
 * Wire up the app-blocker lifecycle in the root layout.
 *
 * - On mount: checks permissions and requests them.
 * - iOS: listens for the shield "Unlock" button tap and navigates to /unlock.
 * - iOS: on each app foreground, checks if a deferred shield tap is pending.
 * - Does NOT activate the lock here — activation happens from the notification
 *   service when a reminder fires (see scheduleReminders / activateLock).
 */
export function useBlockerSetup(): void {
  const router = useRouter();

  // Permissions are requested in onboarding/screen-time, not on app launch.

  // Keep the native shield speaking the device language. Its copy is compiled
  // into the extension, so the app has to hand it a translated version; doing
  // it on every launch keeps it correct after a system language change without
  // tracking that change ourselves.
  useEffect(() => {
    syncShieldStrings();
  }, []);

  // iOS: listen for shield "Unlock" tap while the app is in foreground
  useEffect(() => {
    const remove = addShieldUnlockListener(() => {
      router.push('/unlock');
    });
    return remove;
  }, [router]);

  // iOS: check for a deferred shield tap (app was in background when user tapped)
  useEffect(() => {
    const sub = Linking.addEventListener('url', () => {
      if (consumePendingUnlock()) {
        router.push('/unlock');
      }
    });

    // Also check immediately on mount (app opened via shield tap)
    if (consumePendingUnlock()) {
      router.push('/unlock');
    }

    return () => sub.remove();
  }, [router]);
}

/**
 * Called when a scheduled notification fires — activates the lock.
 * Also used to re-lock if the user dismisses the unlock screen without drinking.
 */
export async function activateBlockerLock(): Promise<void> {
  const { allGranted } = await getBlockerPermissionStatus();
  if (!allGranted) return; // silently skip if permissions weren't granted
  await activateLock();
}

/**
 * Same as activateBlockerLock, but a no-op when the shield is already up.
 *
 * This is what the hydration reminder listener must use: re-activating an
 * already-active shield makes the native extension post its "Boire ma dose"
 * bridge notification, so the user receives two notifications with different
 * bodies at the same minute.
 */
export async function activateBlockerLockIfInactive(): Promise<void> {
  if (isLockActive()) return;
  await activateBlockerLock();
}

/**
 * Called from the unlock screen after the user confirms they drank water.
 * Temporarily unlocks until the next reminder (the user's chosen interval),
 * then the native DeviceActivity monitor re-applies the shield on its own.
 */
export async function unlockAfterDrinking(): Promise<void> {
  const { getSetting } = await import('@/data/settings');
  const intervalMin = await getSetting('interval_min').catch(() => 60);
  await temporarilyUnlockAfterDrinking(intervalMin || 60);
}

/**
 * Called from the unlock screen if the user dismisses without drinking.
 */
export async function relockWithoutDrinking(): Promise<void> {
  const { relockImmediately } = await import('@/services/blocker');
  await relockImmediately();
}

/**
 * Prompt the user to grant Android permissions manually.
 * Called from the settings screen or onboarding.
 */
export function promptAndroidBlockerPermissions(): void {
  if (Platform.OS !== 'android') return;

  Alert.alert(
    'Permissions requises',
    'Pour bloquer les apps lors des rappels, WaterLokk a besoin de deux autorisations système :\n\n• Afficher par-dessus les autres apps\n• Accès à l\'utilisation des apps',
    [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Overlay',
        onPress: () => openBlockerOverlaySettings(),
      },
      {
        text: 'Utilisation',
        onPress: () => openBlockerUsageStatsSettings(),
      },
    ],
  );
}
