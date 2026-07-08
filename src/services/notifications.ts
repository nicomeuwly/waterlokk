import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getSetting } from '@/data/settings';

export const CHANNEL_ID = 'waterlokk-reminders';
export const UNLOCK_NOTIFICATION_ID = 'unlock-reminder';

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

export async function scheduleReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const enabled = await getSetting('notifications_enabled');
  if (!enabled) return;

  const wakeH = await getSetting('wake_hour');
  const wakeM = await getSetting('wake_minute');
  const sleepH = await getSetting('sleep_hour');
  const sleepM = await getSetting('sleep_minute');
  const intervalMin = await getSetting('interval_min');

  const wakeMinutes = wakeH * 60 + wakeM;
  const sleepMinutes = sleepH * 60 + sleepM;

  for (let current = wakeMinutes + intervalMin; current < sleepMinutes; current += intervalMin) {
    const hour = Math.floor(current / 60);
    const minute = current % 60;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Temps de boire 💧',
        body: 'Ouvre WaterLokk pour débloquer ta dose.',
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
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}
