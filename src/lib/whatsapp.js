export function cleanWhatsAppNumber(raw) {
  const digits = String(raw || '').replace(/[^\d]/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) return '233' + digits.slice(1);
  return digits;
}

export function buildOrderWhatsAppUrl(settings, order) {
  const phone = cleanWhatsAppNumber(settings?.whatsapp_number);
  const lines = [
    `Hello ${settings?.store_name || "Muabby's Collection"},`,
    `I would like to confirm my order (*${order.order_code}*):`,
    '',
    ...order.items.map((it, idx) => {
      const modeTag = it.mode === 'wholesale' ? `Wholesale Pack` : `Retail`;
      const preTag = it.is_preorder ? `PRE-ORDER (${it.preorder_eta || '5–7 days'}) · ` : '';
      const sizeStr = it.sizeBreakdown ? `Sizes: ${it.sizeBreakdown}` : `EU ${it.size}`;
      return `${idx + 1}. ${it.name} [${preTag}${modeTag} · ${sizeStr}] — ${it.qty} pair(s) × GHS ${it.unit_price} = GHS ${it.line_total}`;
    }),
    '',
    `Subtotal: GHS ${order.subtotal}`,
    `Delivery (${order.delivery_city}): ${
      String(order.delivery_city || '').toLowerCase().includes('pickup')
        ? 'Free (Shop Pickup)'
        : 'Paid directly to rider / parcel station on delivery'
    }`,
    `*Footwear Total: GHS ${order.total_amount}*`,
    `Payment: ${order.payment_method === 'paystack' ? 'Paid via Paystack' : 'Pay on Confirmation / MoMo'}`,
    '',
    `Name: ${order.customer_name}`,
    `Phone: ${order.customer_phone}`,
    `Location: ${order.delivery_address}, ${order.delivery_city}`,
    order.notes ? `Note: ${order.notes}` : '',
  ].filter(Boolean);

  const text = encodeURIComponent(lines.join('\n'));
  return phone && phone !== '233000000000'
    ? `https://wa.me/${phone}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export function buildQuickProductWhatsAppUrl(settings, product, mode, size) {
  const phone = cleanWhatsAppNumber(settings?.whatsapp_number);
  const price = mode === 'wholesale' ? product.wholesale_price : product.retail_price;
  const preNote = product.is_preorder
    ? ` (PRE-ORDER · ${product.preorder_eta || 'Ready in 5–7 days'})`
    : '';
  const msg =
    mode === 'wholesale'
      ? `Hello ${settings?.store_name || "Muabby's Collection"}, I want to ${
          product.is_preorder ? 'pre-order' : 'order'
        } a Wholesale Pack (${product.wholesale_moq}+ pairs) of *${product.name}*${preNote} at GHS ${price}/pair. Please share details.`
      : `Hello ${settings?.store_name || "Muabby's Collection"}, I would like to ${
          product.is_preorder ? 'pre-order' : 'order'
        } *${product.name}*${preNote}, Size EU ${size} at GHS ${price}.`;
  const text = encodeURIComponent(msg);
  return phone && phone !== '233000000000'
    ? `https://wa.me/${phone}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export function buildWishlistWhatsAppUrl(settings, savedProducts, mode = 'retail') {
  const phone = cleanWhatsAppNumber(settings?.whatsapp_number);
  const lines = [
    `Hello ${settings?.store_name || "Muabby's Collection"},`,
    `Here are the ${savedProducts.length} pairs I saved on my shortlist (${mode === 'wholesale' ? 'Wholesale inquiry' : 'Retail inquiry'}):`,
    '',
    ...savedProducts.map((p, idx) => {
      const price = mode === 'wholesale' ? p.wholesale_price : p.retail_price;
      return `${idx + 1}. ${p.name} (${p.category}) — GHS ${price}${mode === 'wholesale' ? '/pair (6+)' : ''}`;
    }),
    '',
    'Please let me know which EU sizes are ready for dispatch today.',
  ];
  const text = encodeURIComponent(lines.join('\n'));
  return phone && phone !== '233000000000'
    ? `https://wa.me/${phone}?text=${text}`
    : `https://wa.me/?text=${text}`;
}
