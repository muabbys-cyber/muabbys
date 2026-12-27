import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

const DEFAULT_OWNER_SMS_PHONE = "233597535543";
const DEFAULT_OWNER_EMAIL = "support@muabbys.com";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: CORS_HEADERS });
}

function esc(v: unknown): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeGhanaPhone(raw: string): string {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("233") && digits.length === 12) return digits;
  if (digits.startsWith("0") && digits.length === 10) return "233" + digits.slice(1);
  if (digits.length === 9) return "233" + digits;
  return digits.length >= 10 ? digits : "";
}

function resolveEmailImg(raw: unknown): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  return `https://muabbys.com${s.startsWith("/") ? s : `/${s}`}`;
}

async function sendArkeselSms(recipients: string[], message: string) {
  const apiKey = Deno.env.get("ARKESEL_API_KEY");
  if (!apiKey) return { ok: false, skipped: true };
  const sender = (Deno.env.get("ARKESEL_SENDER_ID") || "Muabbys").trim();
  const cleanRecipients = Array.from(
    new Set(recipients.map(normalizeGhanaPhone).filter((p) => p.length >= 10))
  );
  if (cleanRecipients.length === 0) return { ok: false, skipped: true };
  try {
    const res = await fetch("https://sms.arkesel.com/api/v2/sms/send", {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ sender, message, recipients: cleanRecipients }),
    });
    const out = await res.json().catch(() => ({}));
    return { ok: res.ok && out?.status === "success", out };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

async function sendResendEmail(to: string, subject: string, html: string, text: string) {
  const resendKey = Deno.env.get("RESEND_API_KEY");
  if (!resendKey || !to || !to.includes("@")) return { ok: false, skipped: true };
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Muabby's Collection <orders@muabbys.com>",
        to: [to],
        reply_to: DEFAULT_OWNER_EMAIL,
        subject,
        html,
        text,
      }),
    });
    const out = await res.json().catch(() => ({}));
    return { ok: res.ok, out };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ ok: false, error: "Method not allowed" }, 405);

  try {
    const body = await req.json();
    const ownerPhone = (Deno.env.get("OWNER_SMS_PHONE") || DEFAULT_OWNER_SMS_PHONE).trim();
    const ownerEmail = (Deno.env.get("OWNER_NOTIFY_EMAIL") || DEFAULT_OWNER_EMAIL).trim();
    const eventType = String(body?.event_type || "new_order");
    const order = body?.order || body;

    const orderCode = String(order?.order_code || "MC-ORDER");
    const customerName = String(order?.customer_name || "Shopper");
    const customerPhone = String(order?.customer_phone || "");
    const customerEmail = String(order?.customer_email || "").trim();
    const deliveryLocation = [order?.delivery_address, order?.delivery_city]
      .filter(Boolean)
      .join(", ");
    const totalAmt = Number(order?.total_amount || 0);
    const isPaid = String(order?.payment_status || "") === "paid";
    const items = Array.isArray(order?.items) ? order.items : [];
    const custDigits = normalizeGhanaPhone(customerPhone);

    if (eventType === "status_update") {
      const status = String(order?.fulfillment_status || "confirmed");
      const msg = `Muabby's Collection: Hello ${customerName}, your order ${orderCode} status is now "${status}". Questions? WhatsApp 0597535543.`;
      const [smsRes, emailRes] = await Promise.all([
        customerPhone ? sendArkeselSms([customerPhone], msg) : Promise.resolve({ skipped: true }),
        customerEmail && customerEmail.includes("@") && !customerEmail.startsWith("order.")
          ? sendResendEmail(
              customerEmail,
              `Order ${orderCode} Update — Muabby's Collection`,
              `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-top:5px solid #0B2E52;padding:24px;background:#ffffff;">
                <p style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#2B9FD9;margin:0;">Muabby's Collection · Order Update</p>
                <h2 style="color:#0B2E52;margin:8px 0 12px 0;">Status: ${esc(status.toUpperCase())}</h2>
                <p style="font-size:14px;color:#334155;">Hello <strong>${esc(customerName)}</strong>, your order <strong>${esc(orderCode)}</strong> is now <strong>${esc(status)}</strong>.</p>
                ${deliveryLocation ? `<p style="font-size:13px;color:#334155;"><strong>Delivery Location:</strong> ${esc(deliveryLocation)}</p>` : ""}
                <p style="font-size:12px;color:#64748b;margin-top:16px;">WhatsApp: +233 59 753 5543 · muabbys.com</p>
              </div>`,
              msg
            )
          : Promise.resolve({ skipped: true }),
      ]);
      return jsonResponse({ ok: true, sms: smsRes, email: emailRes });
    }

    const itemsRows = items
      .map((it: any) => {
        const imgUrl = resolveEmailImg(it?.image_url || it?.image);
        const lineAmt = Number(it?.line_total ?? Number(it?.unit_price || 0) * Number(it?.qty || 1));
        const sizeLabel = it?.sizeBreakdown || (it?.size ? `EU ${it.size}` : "");
        return `<tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;width:62px;vertical-align:middle;">
            ${
              imgUrl
                ? `<img src="${esc(imgUrl)}" alt="${esc(it?.name || "Footwear")}" width="54" height="54" style="width:54px;height:54px;object-fit:cover;border:1px solid #e2e8f0;background:#f8fafc;display:block;" />`
                : `<div style="width:54px;height:54px;border:1px solid #e2e8f0;background:#f1f5f9;text-align:center;line-height:54px;font-size:11px;color:#94a3b8;">IMG</div>`
            }
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#0B2E52;vertical-align:middle;">
            <strong>${Number(it?.qty || 1)}x</strong> ${esc(it?.name || "Footwear")}
            ${sizeLabel ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(sizeLabel)}</div>` : ""}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0B2E52;vertical-align:middle;white-space:nowrap;">
            ${lineAmt > 0 ? `GHS ${lineAmt.toLocaleString()}` : "Quote"}
          </td>
        </tr>`;
      })
      .join("");

    const ownerHtml = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-top:5px solid #0B2E52;background:#ffffff;">
      <div style="height:4px;background:#EF232A;"></div>
      <div style="padding:24px;">
        <div style="display:inline-block;background:${isPaid ? "#047857" : "#EF232A"};color:#ffffff;font-size:10px;font-weight:700;letter-spacing:0.15em;padding:4px 10px;text-transform:uppercase;">${isPaid ? "PAID ORDER" : "NEW ORDER"}</div>
        <h2 style="margin:10px 0 6px 0;color:#0B2E52;font-size:22px;">Order ${esc(orderCode)}</h2>
        <div style="background:#F4F9FD;border:1px solid #BAE6FD;border-left:4px solid #2B9FD9;padding:12px 14px;margin:12px 0 16px 0;font-size:13px;color:#0B2E52;line-height:1.6;">
          <strong>Customer:</strong> ${esc(customerName)} ${customerPhone ? `· ${esc(customerPhone)}` : ""}<br/>
          <strong>Deliver To:</strong> ${esc(deliveryLocation || "Not provided — confirm on WhatsApp")}
          ${order?.notes ? `<br/><strong>Note:</strong> ${esc(order.notes)}` : ""}
        </div>
        ${
          custDigits
            ? `<div style="margin:0 0 16px 0;">
                <a href="tel:+${esc(custDigits)}" style="display:inline-block;background:#0B2E52;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;margin-right:8px;">Call Customer</a>
                <a href="https://wa.me/${esc(custDigits)}?text=${encodeURIComponent(`Hello ${customerName}, thank you for your Muabby's Collection order ${orderCode}!`)}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-size:12px;font-weight:700;padding:8px 14px;">WhatsApp Customer</a>
              </div>`
            : ""
        }
        ${itemsRows ? `<table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:16px;">${itemsRows}</table>` : ""}
        <div style="background:#F8FAFC;border-left:4px solid #FFD400;padding:12px 14px;font-size:15px;font-weight:700;color:#0B2E52;">
          ${totalAmt > 0 ? `Order Total: GHS ${totalAmt.toLocaleString()} (${isPaid ? "PAID" : "Pending / Pay on Confirmation"})` : "Wholesale / Corporate Quote"}
        </div>
        <p style="margin:16px 0 0 0;font-size:12px;color:#64748b;">Open Admin: <a href="https://muabbys.com/admin" style="color:#2B9FD9;">muabbys.com/admin</a></p>
      </div>
    </div>`;

    const ownerSms = `Muabby's Alert: ${isPaid ? "PAID" : "New"} Order ${orderCode} (GHS ${totalAmt.toLocaleString()}) from ${customerName} (${customerPhone || "WhatsApp"}) · ${deliveryLocation || "Ghana"}. Open muabbys.com/admin`;

    const [ownerSmsRes, ownerEmailRes] = await Promise.all([
      sendArkeselSms([ownerPhone], ownerSms),
      sendResendEmail(
        ownerEmail,
        `${isPaid ? "PAID" : "New"} Order ${orderCode} — ${customerName} (GHS ${totalAmt.toLocaleString()})`,
        ownerHtml,
        ownerSms
      ),
    ]);

    return jsonResponse({ ok: true, ownerSms: ownerSmsRes, ownerEmail: ownerEmailRes });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) }, 500);
  }
});
