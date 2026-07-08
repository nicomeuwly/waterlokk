import React, { createContext, useContext, useEffect, useState } from 'react';
import { getDb } from '@/data/db';

type DBState = 'loading' | 'ready' | 'error';

const DatabaseContext = createContext<DBState>('loading');

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DBState>('loading');

  useEffect(() => {
    getDb()
      .then(() => setState('ready'))
      .catch(() => setState('error'));
  }, []);

  return (
    <DatabaseContext.Provider value={state}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): DBState {
  return useContext(DatabaseContext);
}
