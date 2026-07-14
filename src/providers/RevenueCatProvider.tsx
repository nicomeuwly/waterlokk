import React, { createContext, useContext, useEffect, useState } from 'react';
import { initPurchases, addCustomerInfoListener, isPremium, ENTITLEMENT_ID } from '@/services/purchases';
import type { CustomerInfo } from 'react-native-purchases';

interface RevenueCatState {
  isLoading: boolean;
  isPremiumActive: boolean;
  customerInfo: CustomerInfo | null;
}

const RevenueCatContext = createContext<RevenueCatState>({
  isLoading: true,
  isPremiumActive: false,
  customerInfo: null,
});

export function RevenueCatProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<RevenueCatState>({
    isLoading: true,
    isPremiumActive: false,
    customerInfo: null,
  });

  useEffect(() => {
    initPurchases();

    isPremium().then((active) => {
      setState((s) => ({ ...s, isLoading: false, isPremiumActive: active }));
    });

    const unsub = addCustomerInfoListener((info: CustomerInfo) => {
      const active = info.entitlements.active[ENTITLEMENT_ID] !== undefined;
      setState({ isLoading: false, isPremiumActive: active, customerInfo: info });
    });

    return unsub;
  }, []);

  return (
    <RevenueCatContext.Provider value={state}>
      {children}
    </RevenueCatContext.Provider>
  );
}

export function useRevenueCat(): RevenueCatState {
  return useContext(RevenueCatContext);
}
