/**
 * In-App Purchases stub.
 *
 * expo-in-app-purchases is deprecated since SDK 50.
 * Replace with react-native-iap or expo-purchase when ready.
 * For now all methods are no-ops so the app compiles and runs.
 */

export const PRODUCT_1M = "tarot_go_premium_1m";
export const PRODUCT_12M = "tarot_go_premium_12m";

export type IAPProduct = {
  productId: string;
  title: string;
  description: string;
  price: string;
};

export async function initIAP(): Promise<IAPProduct[]> {
  return [];
}

export async function purchaseProduct(_productId: string): Promise<void> {
  throw new Error("IAP not available yet");
}

export async function disconnectIAP(): Promise<void> {}
