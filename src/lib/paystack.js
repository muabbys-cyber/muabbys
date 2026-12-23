export function launchPaystackCheckout({ publicKey, email, amountGHS, reference, metadata, onSuccess, onCancel, onError }) {
  if (!publicKey || !publicKey.trim()) {
    onError?.('Online Paystack key is not configured yet. Please complete your order via WhatsApp or ask the shop manager to add the Paystack key in Admin Settings.');
    return;
  }

  if (typeof window === 'undefined' || !window.PaystackPop) {
    onError?.('Paystack payment window is still loading. Please try again in a second or use WhatsApp Order.');
    return;
  }

  try {
    const paystack = new window.PaystackPop();
    paystack.newTransaction({
      key: publicKey.trim(),
      email: email && email.includes('@') ? email.trim() : 'customer@muabbys.com',
      amount: Math.round(Number(amountGHS) * 100),
      currency: 'GHS',
      ref: reference,
      metadata,
      onSuccess: (tx) => onSuccess?.(tx),
      onCancel: () => onCancel?.(),
    });
  } catch (err) {
    onError?.(err?.message || 'Could not open Paystack checkout.');
  }
}
