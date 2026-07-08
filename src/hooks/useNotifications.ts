import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { addNotificationResponseListener, setupNotificationChannel } from '@/services/notifications';
import { activateBlockerLock } from '@/hooks/useBlocker';
import { setReminderFired } from '@/stores/reminderStore';

export function useNotificationRouter(): void {
  const router = useRouter();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    void setupNotificationChannel();

    // Activate the app blocker and unlock the reminder screen when a notification fires
    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const route = notification.request.content.data?.route as string | undefined;
      if (route === '/unlock') {
        void activateBlockerLock();
        setReminderFired(true);
      }
    });

    // Navigate to /unlock and mark reminder as fired when the user taps the notification
    const responseSub = addNotificationResponseListener((response) => {
      const route = response.notification.request.content.data?.route as string | undefined;
      if (route === '/unlock') {
        setReminderFired(true);
        router.push('/unlock');
      }
    });

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, [router]);
}
