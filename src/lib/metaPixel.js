/**
 * Meta Pixel (Facebook & Instagram Ads) E-Commerce Event Helpers for Muabby's Collection
 * Pixel ID: 1126172423786241
 */
const firedPurchases = new Set();

function safeFbq(...args) {
  try {
    if (typeof window !== 'undefined' && typeof window.fbq === 'function') {
      window.fbq(...args);
    }
  } catch {
    // Non-blocking
  }
}

export function trackPixelPageView() {
  safeFbq('track', 'PageView');
}

export function trackPixelViewContent(product) {
  if (!product) return;
  safeFbq('track', 'ViewContent', {
    content_ids: [String(product.slug || product.id || '')],
    content_name: product.name || 'Footwear',
    content_category: product.category || 'Footwear',
    content_type: 'product',
    value: Number(product.retail_price || 0),
    currency: 'GHS',
  });
}

export function trackPixelAddToCart({ id, slug, name, category, qty = 1, unit_price = 0 }) {
  const value = Number(unit_price || 0) * Number(qty || 1);
  safeFbq('track', 'AddToCart', {
    content_ids: [String(slug || id || '')],
    content_name: name || 'Footwear',
    content_category: category || 'Footwear',
    content_type: 'product',
    value,
    num_items: Number(qty || 1),
    currency: 'GHS',
  });
}

export function trackPixelInitiateCheckout(items = [], totalAmount = 0) {
  const numItems = items.reduce((sum, it) => sum + Number(it.qty || 1), 0);
  safeFbq('track', 'InitiateCheckout', {
    content_ids: items.map((it) => String(it.slug || it.id || '')).filter(Boolean),
    content_type: 'product',
    num_items: numItems,
    value: Number(totalAmount || 0),
    currency: 'GHS',
  });
}

export function trackPixelOrderCompleted(order) {
  if (!order) return;
  const orderCode = String(order.order_code || '');
  const dedupeKey = `${orderCode}:${order.payment_status || 'pending'}`;
  if (orderCode && firedPurchases.has(dedupeKey)) return;
  if (orderCode) firedPurchases.add(dedupeKey);

  const items = Array.isArray(order.items) ? order.items : [];
  const numItems = items.reduce((sum, it) => sum + Number(it.qty || 1), 0);
  const payload = {
    content_ids: items.map((it) => String(it.slug || it.id || '')).filter(Boolean),
    content_type: 'product',
    num_items: numItems || 1,
    value: Number(order.total_amount || 0),
    currency: 'GHS',
  };

  if (order.payment_status === 'paid') {
    safeFbq('track', 'Purchase', payload, orderCode ? { eventID: orderCode } : undefined);
  } else {
    safeFbq('track', 'Lead', payload, orderCode ? { eventID: `lead-${orderCode}` } : undefined);
  }
}
