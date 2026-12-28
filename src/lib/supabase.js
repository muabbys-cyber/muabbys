import { createClient } from '@supabase/supabase-js';
import fallbackCatalog from '../data/catalog.json';
import fallbackHeroSlides from '../data/heroSlides.json';
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from './siteContent';
import {
  NEW_CORK_BATCH_FLAG,
  NEW_CORK_BATCH_PRODUCTS,
  UPDATED_EXISTING_SANDALS,
} from './newCorkBatch';
import {
  PAYSTACK_BULK_FEE_FLAG,
  calcPriceWithPaystackFee,
} from './paystackFee';
import { friendlyErrorMessage, reportDevError } from './errorMonitor';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://ygkyiqxrwxlqacmsobsn.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_DnuLv-Fhqp7CR5oMKHTBrw_wtHuUEdZ';

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export const DEFAULT_SETTINGS = {
  id: 1,
  store_name: "Muabby's Collection",
  tagline: 'Handcrafted Footwear · Wholesale & Retail',
  whatsapp_number: '233597535543',
  phone_display: '+233 59 753 5543',
  email: 'support@muabbys.com',
  shop_location: 'Ghana · Same-Day Local & Nationwide Delivery',
  instagram_handle: '@muabbyscollection',
  tiktok_handle: '@muabbyscollection',
  facebook_handle: "Muabby's Collection",
  delivery_fee_local: 35,
  delivery_fee_nationwide: 60,
  free_delivery_threshold: 900,
  wholesale_min_pairs: 6,
  paystack_public_key:
    import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || 'pk_test_17b10428a0b6fb96728db4434a6a3aaf1a9028f6',
  cloudinary_cloud_name: import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'ipc8ez8g',
  cloudinary_upload_preset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'muabbys_assets',
  categories: ['Slippers', 'Shoes', 'Half Shoes', 'Sandals'],
  site_content: DEFAULT_SITE_CONTENT,
  announcement_items: [
    'WHOLESALE & RETAIL FOOTWEAR · NATIONWIDE DELIVERY',
    'SLIPPERS · SHOES · HALF SHOES · ROYAL SANDALS',
    'WHOLESALE PACKS FROM 6 PAIRS · SIZES 40–46',
    'PAY VIA PAYSTACK MOMO OR ORDER DIRECTLY ON WHATSAPP',
  ],
};

export function getStoreCategories(settings, products = []) {
  const base =
    Array.isArray(settings?.categories) && settings.categories.length > 0
      ? settings.categories
      : ['Slippers', 'Shoes', 'Half Shoes', 'Sandals'];
  const seen = new Set();
  const out = [];
  for (const c of base) {
    const clean = String(c || '').trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
    }
  }
  for (const p of products || []) {
    const clean = String(p?.category || '').trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
    }
  }
  return out;
}

export async function fetchStoreData() {
  try {
    const [prodRes, heroRes, setRes] = await Promise.all([
      supabase.from('products').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false }),
      supabase.from('hero_slides').select('*').eq('active', true).order('sort_order', { ascending: true }),
      supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (prodRes.error) reportDevError('supabase.products', prodRes.error);
    if (heroRes.error) reportDevError('supabase.hero_slides', heroRes.error);
    if (setRes.error) reportDevError('supabase.store_settings', setRes.error);

    const isFromSupabase = Boolean(prodRes.data && prodRes.data.length > 0);
    const rawProducts = isFromSupabase ? prodRes.data : fallbackCatalog;
    const heroSlides = heroRes.data && heroRes.data.length > 0 ? heroRes.data : fallbackHeroSlides;
    const rawSettings = setRes.data ? { ...DEFAULT_SETTINGS, ...setRes.data } : DEFAULT_SETTINGS;
    const isCorkBatchSynced = Boolean(rawSettings?.site_content?.[NEW_CORK_BATCH_FLAG]);
    const isPaystackFeeSynced = Boolean(rawSettings?.site_content?.[PAYSTACK_BULK_FEE_FLAG]);

    let products = rawProducts;
    if (!isCorkBatchSynced) {
      const existingSlugs = new Set(rawProducts.map((p) => p.slug));
      const newMap = Object.fromEntries(NEW_CORK_BATCH_PRODUCTS.map((p) => [p.slug, p]));
      const patched = rawProducts.map((p) => {
        if (UPDATED_EXISTING_SANDALS[p.slug]) return { ...p, ...UPDATED_EXISTING_SANDALS[p.slug] };
        if (newMap[p.slug]) return { ...p, ...newMap[p.slug] };
        return p;
      });
      const missingNew = NEW_CORK_BATCH_PRODUCTS.filter((p) => !existingSlugs.has(p.slug));
      products = [...missingNew, ...patched].sort(
        (a, b) => Number(a.sort_order ?? 999) - Number(b.sort_order ?? 999)
      );
    }

    // Until /admin performs the one-time Supabase 1.95% price update, apply it live on display
    if (isFromSupabase && !isPaystackFeeSynced) {
      products = products.map((p) => ({
        ...p,
        retail_price: calcPriceWithPaystackFee(p.retail_price) || p.retail_price,
        wholesale_price: calcPriceWithPaystackFee(p.wholesale_price) || p.wholesale_price,
      }));
    }

    const settings = {
      ...rawSettings,
      site_content: mergeSiteContent(rawSettings.site_content),
    };

    return {
      products,
      heroSlides,
      settings,
    };
  } catch (err) {
    console.warn('Using local fallback catalog:', err);
    return {
      products: fallbackCatalog,
      heroSlides: fallbackHeroSlides,
      settings: {
        ...DEFAULT_SETTINGS,
        site_content: mergeSiteContent(DEFAULT_SITE_CONTENT),
      },
    };
  }
}

export function generateOrderCode() {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MC-${yy}${mm}${dd}-${rand}`;
}

export async function saveOrderToSupabase(orderPayload, options = {}) {
  const { notify = true } = options;
  try {
    const { error } = await supabase.from('orders').insert([orderPayload]);
    if (error) {
      reportDevError('supabase.saveOrder', error, { order_code: orderPayload?.order_code });
      return {
        ok: false,
        error: friendlyErrorMessage(
          error,
          'We could not save your order online right now. Please tap WhatsApp so Abigail can confirm it immediately.'
        ),
      };
    }
    // Skip email & SMS for WhatsApp orders (owner already receives the WhatsApp message directly)
    // and for unpaid Paystack popup pre-saves (notify: false). Corporate web quotes (CORP-*) still notify.
    const isWhatsAppOrder =
      String(orderPayload?.payment_method || '').toLowerCase() === 'whatsapp' &&
      !String(orderPayload?.order_code || '').toUpperCase().startsWith('CORP-');

    if (notify && !isWhatsAppOrder) {
      supabase.functions
        .invoke('notify-muabbys-order', { body: { event_type: 'new_order', order: orderPayload } })
        .catch(() => {});
    }
    return { ok: true };
  } catch (err) {
    reportDevError('supabase.saveOrder.catch', err, { order_code: orderPayload?.order_code });
    return {
      ok: false,
      error: friendlyErrorMessage(
        err,
        'Weak internet connection while saving your order. Please try again or confirm via WhatsApp.'
      ),
    };
  }
}

export async function sendOrderStatusEmail(order) {
  try {
    await supabase.functions.invoke('notify-muabbys-order', {
      body: { event_type: 'status_update', order },
    });
  } catch {
    // Non-blocking
  }
}

export async function trackOrderByCode(code) {
  try {
    const { data, error } = await supabase.rpc('track_order_by_code', { p_code: code.trim() });
    if (error) {
      reportDevError('supabase.trackOrder', error, { code });
      return {
        data: null,
        error: friendlyErrorMessage(error, 'Could not check order status right now. Please try again shortly.'),
      };
    }
    return { data: Array.isArray(data) && data.length > 0 ? data[0] : null, error: null };
  } catch (err) {
    reportDevError('supabase.trackOrder.catch', err, { code });
    return {
      data: null,
      error: friendlyErrorMessage(err, 'Could not reach the tracking service right now. Please check your internet.'),
    };
  }
}

export async function validatePromoCode(code, subtotal) {
  const clean = String(code || '').trim().toUpperCase();
  if (!clean) return { ok: false, error: 'Please enter a promo code.' };
  try {
    const { data, error } = await supabase.rpc('validate_coupon_code', {
      p_code: clean,
      p_subtotal: Number(subtotal || 0),
    });
    if (error) {
      reportDevError('supabase.validatePromoCode', error, { code: clean });
      return {
        ok: false,
        error: friendlyErrorMessage(error, 'Could not check that promo code right now. Please try again.'),
      };
    }
    const row = Array.isArray(data) && data.length > 0 ? data[0] : null;
    if (!row) return { ok: false, error: `Promo code "${clean}" is not valid or has expired.` };
    if (Number(row.discount_amount) < 0) {
      return {
        ok: false,
        error: `Code "${row.code}" requires a minimum order of GHS ${Number(row.min_order_ghs).toLocaleString()}.`,
      };
    }
    return { ok: true, coupon: row };
  } catch (err) {
    reportDevError('supabase.validatePromoCode.catch', err, { code: clean });
    return {
      ok: false,
      error: friendlyErrorMessage(err, 'Could not verify promo code right now. Please try again.'),
    };
  }
}

export async function uploadMediaFile(file, folder = 'uploads') {
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase();
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `${folder}/${safeName}`;
  const { error } = await supabase.storage.from('muabbys-media').upload(path, file, {
    cacheControl: '3600',
    upsert: true,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  const { data } = supabase.storage.from('muabbys-media').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Server-side Paystack verification via Supabase Edge Function `verify-paystack-payment`.
 * Never trusts client browser callbacks — verifies status, currency (GHS), and exact amount
 * directly against Paystack API using PAYSTACK_SECRET_KEY before marking an order PAID.
 */
export async function verifyPaystackOrder({ reference, orderCode, orderPayload }) {
  try {
    const { data, error } = await supabase.functions.invoke('verify-paystack-payment', {
      body: { reference, orderCode, orderPayload },
    });
    if (error) {
      reportDevError('supabase.verifyPaystackOrder', error, { reference, orderCode });
      return {
        ok: false,
        verified: false,
        error: friendlyErrorMessage(
          error,
          'We could not confirm your payment automatically. Please send your reference on WhatsApp.'
        ),
      };
    }
    return data || { ok: false, verified: false, error: 'Could not confirm payment right now. Please contact us on WhatsApp.' };
  } catch (err) {
    reportDevError('supabase.verifyPaystackOrder.catch', err, { reference, orderCode });
    return {
      ok: false,
      verified: false,
      error: friendlyErrorMessage(
        err,
        'Weak connection while verifying payment. Please message us on WhatsApp with your order reference.'
      ),
    };
  }
}

/**
 * Direct in-page Ghana Mobile Money charge (MTN MoMo / Telecel Cash / AT Money)
 * via Supabase Edge Function `paystack-momo-charge`.
 */
export async function initiateDirectMomoCharge({ phone, provider, orderCode, reference, orderPayload }) {
  try {
    const { data, error } = await supabase.functions.invoke('paystack-momo-charge', {
      body: { action: 'initiate', phone, provider, orderCode, reference, orderPayload },
    });
    if (error) {
      reportDevError('supabase.initiateDirectMomoCharge', error, { provider, orderCode });
      return {
        ok: false,
        fallbackToPopup: true,
        error: friendlyErrorMessage(error, 'Could not reach Mobile Money checkout right now.'),
      };
    }
    return data || { ok: false, fallbackToPopup: true, error: 'Mobile Money service did not respond.' };
  } catch (err) {
    reportDevError('supabase.initiateDirectMomoCharge.catch', err, { provider, orderCode });
    return {
      ok: false,
      fallbackToPopup: true,
      error: friendlyErrorMessage(err, 'Weak connection reaching Mobile Money. Switching to standard checkout...'),
    };
  }
}

export async function submitMomoChargeOtp({ reference, otp }) {
  try {
    const { data, error } = await supabase.functions.invoke('paystack-momo-charge', {
      body: { action: 'submit_otp', reference, otp },
    });
    if (error) {
      reportDevError('supabase.submitMomoChargeOtp', error, { reference });
      return { ok: false, error: friendlyErrorMessage(error, 'Could not verify the code right now. Please try again.') };
    }
    return data || { ok: false, error: 'Could not verify the code right now. Please try again.' };
  } catch (err) {
    reportDevError('supabase.submitMomoChargeOtp.catch', err, { reference });
    return { ok: false, error: friendlyErrorMessage(err, 'Connection error verifying code. Please try again.') };
  }
}

export async function checkMomoChargeStatus(reference) {
  if (!reference) return { ok: false, paid: false, status: 'pending' };
  try {
    const { data, error } = await supabase.functions.invoke('paystack-momo-charge', {
      body: { action: 'status', reference },
    });
    if (error) return { ok: false, paid: false, status: 'pending' };
    return data || { ok: false, paid: false, status: 'pending' };
  } catch {
    return { ok: false, paid: false, status: 'pending' };
  }
}
