import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getSetting } from '@/data/settings';
import { isPremium } from '@/services/purchases';
import { DEV_MODE } from '@/lib/devMode';
import { translate, type TranslationKey } from '@/core/i18n';
import { getDeviceLocale } from '@/providers/LocaleProvider';

// Notification copy is built outside React (scheduling runs from services and
// hooks), so it resolves the device locale directly instead of using useLocale.
const tr = (key: TranslationKey) => translate(getDeviceLocale(), key);

export const CHANNEL_ID = 'waterlokk-reminders';
export const UNLOCK_NOTIFICATION_ID = 'unlock-reminder';

// Hydration reminders get a prefixed identifier so rescheduling them never
// wipes unrelated one-shots (like the trial-end courtesy reminder).
const HYDRATION_PREFIX = 'hydration-reminder-';
export const TRIAL_REMINDER_ID = 'trial-end-reminder';

// Bodies rotate across the day's slots so reminders never go stale. The copy
// lives in the catalogues; notifications are scheduled outside React, so the
// locale is read from the module-level device locale rather than a hook.
const REMINDER_BODY_KEYS = [
  'notif.reminderBody1',
  'notif.reminderBody2',
  'notif.reminderBody3',
  'notif.reminderBody4',
] as const satisfies readonly TranslationKey[];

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
        title: tr('notif.reminderTitle'),
        body: tr(REMINDER_BODY_KEYS[variant++ % REMINDER_BODY_KEYS.length]!),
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
        title: tr('notif.trialEndTitle'),
        body: tr('notif.trialEndBody'),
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
