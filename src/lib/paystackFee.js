export const PAYSTACK_GH_FEE_RATE = 0.0195;
export const PAYSTACK_BULK_FEE_FLAG = 'paystack_195_existing_synced_v1';

/**
 * Computes the customer-facing store price so that after Paystack Ghana deducts 1.95%,
 * the merchant takes home at least the exact `baseGhs` amount.
 */
export function calcPriceWithPaystackFee(baseGhs) {
  const n = Number(baseGhs);
  if (!Number.isFinite(n) || n <= 0) return '';
  return Math.ceil(n / (1 - PAYSTACK_GH_FEE_RATE));
}

export function calcPaystackFee(grossGhs) {
  const n = Number(grossGhs);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Number((n * PAYSTACK_GH_FEE_RATE).toFixed(2));
}

export function estimateTakeHome(grossGhs) {
  const n = Number(grossGhs);
  if (!Number.isFinite(n) || n <= 0) return '';
  return Math.round(n * (1 - PAYSTACK_GH_FEE_RATE));
}
