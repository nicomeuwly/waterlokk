import Purchases, { LOG_LEVEL, type CustomerInfo } from 'react-native-purchases';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { DEV_MODE } from '@/lib/devMode';

// Must match the entitlement identifier in the RevenueCat dashboard exactly
// (it is "WaterLokk Premium" there, and identifiers can't be renamed).
export const ENTITLEMENT_ID = 'WaterLokk Premium';
export const PRODUCT_MONTHLY = 'monthly_premium';
export const PRODUCT_YEARLY = 'yearly_premium';

// 'cancelled' is a distinct outcome: the user closing the payment sheet is
// not an error and must not trigger an error alert.
export type PurchaseResult = 'success' | 'cancelled' | 'error';

export function initPurchases(): void {
  const key =
    Platform.OS === 'ios'
      ? Constants.expoConfig?.extra?.revenuecatIosKey
      : Constants.expoConfig?.extra?.revenuecatAndroidKey;

  if (!key) {
    console.warn('[Purchases] RevenueCat key not found in app config');
    return;
  }

  // Debug logs land in the NATIVE console (Xcode/Logcat), not Metro.
  Purchases.setLogLevel(DEV_MODE ? LOG_LEVEL.DEBUG : LOG_LEVEL.ERROR);
  Purchases.configure({ apiKey: key });
}

export async function getCustomerInfo(): Promise<CustomerInfo> {
  return Purchases.getCustomerInfo();
}

export async function isPremium(): Promise<boolean> {
  try {
    const info = await Purchases.getCustomerInfo();
    return info.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch {
    return false;
  }
}

async function purchaseProduct(productId: string): Promise<PurchaseResult> {
  try {
    const offerings = await Purchases.getOfferings();
    const packages = offerings.current?.availablePackages ?? [];
    const pkg = packages.find((p) => p.product.identifier === productId);
    if (!pkg) {
      console.warn(
        `[Purchases] Product "${productId}" not found in current offering. Available:`,
        packages.map((p) => p.product.identifier),
      );
      return 'error';
    }

    const { customerInfo } = await Purchases.purchasePackage(pkg);
    if (customerInfo.entitlements.active[ENTITLEMENT_ID] !== undefined) return 'success';

    // The store accepted the purchase but RevenueCat granted no entitlement:
    // the product is not attached to "premium" in the dashboard (Test Store
    // products are separate entries from store products and need their own
    // attachment).
    console.warn(
      `[Purchases] Purchase of "${productId}" completed but entitlement "${ENTITLEMENT_ID}" is not active.`,
      'Active entitlements:',
      Object.keys(customerInfo.entitlements.active),
      '→ check the product → entitlement attachment in the RevenueCat dashboard.',
    );
    return 'error';
  } catch (e) {
    const err = e as { userCancelled?: boolean; code?: string | number; message?: string };
    if (err.userCancelled) return 'cancelled';
    console.warn(`[Purchases] Purchase of "${productId}" failed:`, err.code, err.message);
    return 'error';
  }
}

export async function purchaseMonthly(): Promise<PurchaseResult> {
  return purchaseProduct(PRODUCT_MONTHLY);
}

export async function purchaseYearly(): Promise<PurchaseResult> {
  return purchaseProduct(PRODUCT_YEARLY);
}

export async function restorePurchases(): Promise<boolean> {
  try {
    const info = await Purchases.restorePurchases();
    return info.entitlements.active[ENTITLEMENT_ID] !== undefined;
  } catch (e) {
    const err = e as { code?: string | number; message?: string };
    console.warn('[Purchases] Restore failed:', err.code, err.message);
    return false;
  }
}

export function addCustomerInfoListener(
  listener: (info: CustomerInfo) => void
): () => void {
  Purchases.addCustomerInfoUpdateListener(listener);
  return () => Purchases.removeCustomerInfoUpdateListener(listener);
}
