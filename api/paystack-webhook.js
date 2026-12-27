import crypto from 'node:crypto';

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || 'https://ygkyiqxrwxlqacmsobsn.supabase.co';
const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_DnuLv-Fhqp7CR5oMKHTBrw_wtHuUEdZ';

async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (req.body && typeof req.body === 'object') return JSON.stringify(req.body);

  return await new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function extractOrderCode(eventData, reference) {
  const fromMeta =
    eventData?.metadata?.order_code ||
    eventData?.metadata?.orderCode ||
    eventData?.metadata?.custom_fields?.find?.(
      (f) => f?.variable_name === 'order_code'
    )?.value;
  if (fromMeta) return String(fromMeta).trim();

  // Reference format used by Muabby's: MC-YYMMDD-XXXX-TIMESTAMP
  const match = String(reference || '').match(/^(MC-\d{6}-\d{4})/i);
  return match ? match[1].toUpperCase() : '';
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'muabbys-paystack-webhook',
      status: 'listening',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const rawBody = await readRawBody(req);
    const paystackSecret = process.env.PAYSTACK_SECRET_KEY || '';

    // If PAYSTACK_SECRET_KEY is also configured in Vercel, enforce HMAC-SHA512 signature upfront
    if (paystackSecret) {
      const signature = String(req.headers['x-paystack-signature'] || '');
      const expected = crypto
        .createHmac('sha512', paystackSecret)
        .update(rawBody)
        .digest('hex');
      if (signature !== expected) {
        return res.status(401).json({ ok: false, error: 'Invalid signature' });
      }
    }

    const event = rawBody ? JSON.parse(rawBody) : {};
    const eventType = String(event?.event || '');

    if (eventType !== 'charge.success') {
      return res.status(200).json({ received: true, ignored: eventType || 'unknown' });
    }

    const reference = String(event?.data?.reference || '').trim();
    if (!reference) {
      return res.status(400).json({ ok: false, error: 'Missing transaction reference' });
    }

    const orderCode = extractOrderCode(event?.data, reference);
    const fnHeaders = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
    };

    // Delegate verification directly to Muabby's Supabase Edge Functions which hold
    // PAYSTACK_SECRET_KEY + SUPABASE_SERVICE_ROLE_KEY and verify against Paystack API.
    const [momoCheck, verifyCheck] = await Promise.allSettled([
      fetch(`${SUPABASE_URL}/functions/v1/paystack-momo-charge`, {
        method: 'POST',
        headers: fnHeaders,
        body: JSON.stringify({ action: 'status', reference }),
      }).then((r) => r.json().catch(() => null)),
      fetch(`${SUPABASE_URL}/functions/v1/verify-paystack-payment`, {
        method: 'POST',
        headers: fnHeaders,
        body: JSON.stringify({ reference, orderCode }),
      }).then((r) => r.json().catch(() => null)),
    ]);

    const momoRes = momoCheck.status === 'fulfilled' ? momoCheck.value : null;
    const verifyRes = verifyCheck.status === 'fulfilled' ? verifyCheck.value : null;
    const verified = Boolean(momoRes?.paid || verifyRes?.verified);

    return res.status(200).json({
      received: true,
      reference,
      orderCode: orderCode || undefined,
      verified,
    });
  } catch (err) {
    console.error('Muabbys Paystack webhook error:', err);
    return res.status(400).json({ ok: false, error: 'Invalid webhook payload' });
  }
}
