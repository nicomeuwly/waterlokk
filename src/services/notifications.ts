import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getSetting } from '@/data/settings';
import { isPremium } from '@/services/purchases';
import { DEV_MODE } from '@/lib/devMode';

export const CHANNEL_ID = 'waterlokk-reminders';
export const UNLOCK_NOTIFICATION_ID = 'unlock-reminder';

// Hydration reminders get a prefixed identifier so rescheduling them never
// wipes unrelated one-shots (like the trial-end courtesy reminder).
const HYDRATION_PREFIX = 'hydration-reminder-';
export const TRIAL_REMINDER_ID = 'trial-end-reminder';

// The brand voice in one line: "à l'eau" ↔ "allô" — the French "Hydration
// Time!". Bodies rotate across the day's slots so reminders never go stale.
export const REMINDER_TITLE = "À l'eau, c'est l'heure 💧";
export const REMINDER_BODIES = [
  'Stop le scroll. Une dose d’eau et ton tel est à toi.',
  'Ton téléphone fait une pause. Bois ta dose pour le réveiller.',
  'Petite gorgée, grande victoire. Bois pour débloquer.',
  'Ta dose t’attend. Ton téléphone aussi.',
] as const;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function setupNotificationChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Rappels hydratation',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#0B3D5C',
  });
}

export async function requestPermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function getPermissionStatus(): Promise<Notifications.PermissionStatus> {
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

export async function canAskAgain(): Promise<boolean> {
  const { canAskAgain: ask } = await Notifications.getPermissionsAsync();
  return ask;
}

async function cancelHydrationReminders(): Promise<void> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => n.identifier.startsWith(HYDRATION_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

export async function scheduleReminders(): Promise<void> {
  await cancelHydrationReminders();

  // The ritual (reminders + lock) is the premium feature: without an active
  // entitlement nothing is ever scheduled, whatever path led here. Free users
  // keep manual tracking only. DEV_MODE bypasses for testing without a
  // sandbox purchase.
  if (!DEV_MODE && !(await isPremium())) return;

  const enabled = await getSetting('notifications_enabled');
  if (!enabled) return;

  const wakeH = await getSetting('wake_hour');
  const wakeM = await getSetting('wake_minute');
  const sleepH = await getSetting('sleep_hour');
  const sleepM = await getSetting('sleep_minute');
  const intervalMin = await getSetting('interval_min');

  const wakeMinutes = wakeH * 60 + wakeM;
  const sleepMinutes = sleepH * 60 + sleepM;

  let variant = 0;
  for (let current = wakeMinutes + intervalMin; current < sleepMinutes; current += intervalMin) {
    const hour = Math.floor(current / 60);
    const minute = current % 60;

    await Notifications.scheduleNotificationAsync({
      identifier: `${HYDRATION_PREFIX}${hour}-${minute}`,
      content: {
        title: REMINDER_TITLE,
        body: REMINDER_BODIES[variant++ % REMINDER_BODIES.length],
        data: { route: '/unlock' },
        categoryIdentifier: CHANNEL_ID,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: CHANNEL_ID,
      },
    });
  }
}

export async function cancelAllReminders(): Promise<void> {
  await cancelHydrationReminders();
}

// Blinkist-style trust move: the trial timeline on the paywall promises a
// heads-up before the first charge — this is that heads-up (day 5 of 7).
// Best-effort: silently no-ops without notification permission.
export async function scheduleTrialEndReminder(): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(TRIAL_REMINDER_ID).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: TRIAL_REMINDER_ID,
      content: {
        title: 'Ton essai gratuit se termine dans 2 jours',
        body: 'Comme promis, on te prévient. Tu peux annuler en 2 taps, ou ne rien faire pour continuer.',
        categoryIdentifier: CHANNEL_ID,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 5 * 24 * 60 * 60,
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    // courtesy reminder only — never block the purchase flow
  }
}

export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}
