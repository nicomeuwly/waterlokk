import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { isOnboardingDone } from '@/data/settings';
import { useDatabase } from '@/providers/DatabaseProvider';

export default function Index() {
  const router = useRouter();
  const dbState = useDatabase();

  useEffect(() => {
    if (dbState !== 'ready') return;
    isOnboardingDone().then((done) => {
      if (done) {
        router.replace('/(app)/home');
      } else {
        router.replace('/onboarding/welcome');
      }
    });
  }, [dbState, router]);

  return null;
}
