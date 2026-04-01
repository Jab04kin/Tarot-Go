/**
 * In-App Purchases wrapper.
 *
 * Product IDs — configure in App Store Connect / Google Play Console:
 *   - tarot_go_premium_1m   (1-month subscription)
 *   - tarot_go_premium_12m  (12-month subscription)
 *
 * On web: IAP is unavailable, premium stays mock-only via admin.
 */
import { Platform } from "@/lib/platform";

import { grantPremiumMonths } from "./storage";

/* ─── product IDs ─── */

export const PRODUCT_1M = "tarot_go_premium_1m";
export const PRODUCT_12M = "tarot_go_premium_12m";
const ALL_PRODUCTS = [PRODUCT_1M, PRODUCT_12M];

/* ─── public API ─── */

export type IAPProduct = {
  productId: string;
  title: string;
  description: string;
  price: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let _iap: any = null;
let _connected = false;

async function mod(): Promise<any> {
  if (Platform.OS === "web") return null;
  if (!_iap) _iap = await import("expo-in-app-purchases");
  return _iap;
}

/** Connect to the store and fetch products. Call once on app start. */
export async function initIAP(): Promise<IAPProduct[]> {
  const iap = await mod();
  if (!iap) return [];
  try {
    await iap.connectAsync();
    _connected = true;

    iap.setPurchaseListener(
      ({ responseCode, results }: { responseCode: number; results?: any[] }) => {
        if (responseCode === iap.IAPResponseCode.OK && results) {
          for (const purchase of results) {
            void (async () => {
              const months = purchase.productId === PRODUCT_12M ? 12 : 1;
              await grantPremiumMonths(months);
              await iap.finishTransactionAsync(purchase, true);
            })();
          }
        }
      },
    );

    const { results } = await iap.getProductsAsync(ALL_PRODUCTS);
    if (!results) return [];
    return results.map((p: any) => ({
      productId: p.productId,
      title: p.title,
      description: p.description,
      price: p.price,
    }));
  } catch {
    return [];
  }
}

/** Initiate a purchase. Returns when the purchase sheet is shown. */
export async function purchaseProduct(productId: string): Promise<void> {
  const iap = await mod();
  if (!iap || !_connected) throw new Error("IAP not available");
  await iap.purchaseItemAsync(productId);
}

/** Disconnect from the store (call on unmount if needed). */
export async function disconnectIAP(): Promise<void> {
  if (!_connected) return;
  const iap = await mod();
  if (!iap) return;
  await iap.disconnectAsync();
  _connected = false;
}
