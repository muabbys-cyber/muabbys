function loadPaystackScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.PaystackPop) {
      resolve(window.PaystackPop);
      return;
    }
    const existing = document.querySelector('script[src*="js.paystack.co"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.PaystackPop));
      existing.addEventListener('error', () => reject(new Error('Paystack script failed to load.')));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v2/inline.js';
    script.async = true;
    script.onload = () => resolve(window.PaystackPop);
    script.onerror = () => reject(new Error('Paystack script failed to load.'));
    document.head.appendChild(script);
  });
}

export async function launchPaystackCheckout({
  publicKey,
  email,
  amountGHS,
  reference,
  channels = ['mobile_money', 'card', 'bank'],
  metadata,
  onReady,
  onSuccess,
  onCancel,
  onError,
}) {
  const key = (
    publicKey ||
    import.meta.env.VITE_PAYSTACK_PUBLIC_KEY ||
    'pk_test_17b10428a0b6fb96728db4434a6a3aaf1a9028f6'
  ).trim();

  if (!key) {
    onError?.(
      'Online Paystack key is not configured yet. Please complete your order via WhatsApp or add the Paystack key in Admin Settings.'
    );
    return;
  }

  try {
    const PaystackPop = await loadPaystackScript();
    if (!PaystackPop) {
      onError?.('Paystack payment window is still loading. Please try again in a second.');
      return;
    }

    const safeEmail = email && email.includes('@') ? email.trim() : 'support@muabbys.com';
    const amountPesewas = Math.max(100, Math.round(Number(amountGHS) * 100));

    // Support both Paystack Inline v2 (`new PaystackPop().newTransaction`) and v1 (`PaystackPop.setup`)
    if (typeof PaystackPop === 'function') {
      const paystack = new PaystackPop();
      if (typeof paystack.newTransaction === 'function') {
        onReady?.();
        paystack.newTransaction({
          key,
          email: safeEmail,
          amount: amountPesewas,
          currency: 'GHS',
          ref: reference,
          channels,
          metadata,
          onSuccess: (tx) => onSuccess?.(tx),
          onCancel: () => onCancel?.(),
        });
        return;
      }
    }

    if (typeof PaystackPop.setup === 'function') {
      const handler = PaystackPop.setup({
        key,
        email: safeEmail,
        amount: amountPesewas,
        currency: 'GHS',
        ref: reference,
        channels,
        metadata,
        callback: (tx) => onSuccess?.(tx),
        onClose: () => onCancel?.(),
      });
      onReady?.();
      handler.openIframe();
      return;
    }

    onError?.('Paystack checkout could not initialize in this browser.');
  } catch (err) {
    onError?.(err?.message || 'Could not open Paystack checkout.');
  }
}
