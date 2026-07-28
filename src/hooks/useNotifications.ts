import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { addNotificationResponseListener, setupNotificationChannel } from '@/services/notifications';
import { activateBlockerLockIfInactive } from '@/hooks/useBlocker';
import { setReminderFired } from '@/stores/reminderStore';

export function useNotificationRouter(): void {
  const router = useRouter();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    void setupNotificationChannel();

    // Activate the app blocker and unlock the reminder screen when a notification fires.
    //
    // The shield is only (re)activated when it isn't already up. Calling
    // activateBlockerLock() unconditionally makes the native extension post its
    // own "Boire ma dose" bridge notification on top of the hydration reminder
    // that just fired — two notifications, two different bodies, same minute.
    // See app.config.ts (expo-app-blocker `notification`) for why that bridge
    // notification exists and must stay.
    const receivedSub = Notifications.addNotificationReceivedListener((notification) => {
      const route = notification.request.content.data?.route as string | undefined;
      if (route === '/unlock') {
        void activateBlockerLockIfInactive();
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
