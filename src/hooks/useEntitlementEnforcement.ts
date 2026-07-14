import { useEffect } from 'react';
import { useRevenueCat } from '@/providers/RevenueCatProvider';
import { useDatabase } from '@/providers/DatabaseProvider';
import { scheduleReminders, cancelAllReminders } from '@/services/notifications';
import { suspendBlocking, resumeBlocking } from '@/services/blocker';
import { DEV_MODE } from '@/lib/devMode';

// Keeps the ritual (reminders + native app blocking) in sync with the
// RevenueCat entitlement:
// - trial/subscription lapses → hydration reminders are cancelled and the
//   Screen Time shield is suspended (the selection is kept for a comeback);
// - entitlement gained (purchase, restore) → reminders are (re)scheduled if
//   the user enabled notifications, and blocking resumes.
// scheduleReminders itself re-checks the entitlement, so this hook can never
// grant more than the subscription allows.
export function useEntitlementEnforcement(): void {
  const { isPremiumActive, isLoading } = useRevenueCat();
  const dbState = useDatabase();

  useEffect(() => {
    if (isLoading || dbState !== 'ready') return;
    if (isPremiumActive || DEV_MODE) {
      void scheduleReminders();
      void resumeBlocking();
    } else {
      void cancelAllReminders();
      void suspendBlocking();
    }
  }, [isPremiumActive, isLoading, dbState]);
}
