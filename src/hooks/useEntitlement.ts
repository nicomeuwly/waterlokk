import { useRevenueCat } from '@/providers/RevenueCatProvider';

export function useEntitlement(): { isPremium: boolean; isLoading: boolean } {
  const { isPremiumActive, isLoading } = useRevenueCat();
  return { isPremium: isPremiumActive, isLoading };
}
