import { useState, useCallback, useEffect } from 'react';
import { calculerObjectifQuotidien } from '@/core/hydration';
import { getTodayTotal, addEntry } from '@/data/entries';
import { getSetting } from '@/data/settings';
import { useDatabase } from '@/providers/DatabaseProvider';

interface HydrationState {
  goalMl: number;
  consumedMl: number;
  progressPct: number;
  refresh: () => Promise<void>;
  addWater: (ml: number, source?: 'manual' | 'unlock') => Promise<void>;
}

export function useHydration(): HydrationState {
  const dbState = useDatabase();
  const [goalMl, setGoalMl] = useState(2000);
  const [consumedMl, setConsumedMl] = useState(0);

  const refresh = useCallback(async () => {
    if (dbState !== 'ready') return;
    const [weight, total] = await Promise.all([
      getSetting('weight_kg'),
      getTodayTotal(),
    ]);
    setGoalMl(calculerObjectifQuotidien(weight));
    setConsumedMl(total);
  }, [dbState]);

  // Async data load: every setState happens after an await (post-paint), the
  // sync-setState rule just can't see through the async boundary.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void refresh(); }, [refresh]);

  const addWater = useCallback(async (ml: number, source: 'manual' | 'unlock' = 'manual') => {
    await addEntry(ml, source);
    await refresh();
  }, [refresh]);

  const progressPct = Math.min(100, Math.round((consumedMl / goalMl) * 100));

  return { goalMl, consumedMl, progressPct, refresh, addWater };
}
