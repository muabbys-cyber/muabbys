// Optional Supabase Edge Function copy of Muabby's Paystack Webhook
// (Live webhook is already hosted automatically at https://muabbys.com/api/paystack-webhook)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function verifySignature(rawBody: string, signature: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-512" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return expected === signature;
}

Deno.serve(async (req) => {
  if (req.method === "GET") {
    return new Response(JSON.stringify({ ok: true, status: "listening" }), {
      headers: { "Content-Type": "application/json" },
    });
  }
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const secret = Deno.env.get("PAYSTACK_SECRET_KEY") || "";
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";

  if (!secret || !(await verifySignature(rawBody, signature, secret))) {
    return new Response(JSON.stringify({ error: "Invalid signature" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const event = JSON.parse(rawBody);
  if (event?.event === "charge.success") {
    const reference = String(event?.data?.reference || "").trim();
    const orderCode = String(event?.data?.metadata?.order_code || "").trim();
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    if (reference || orderCode) {
      const filter = orderCode
        ? `order_code.eq.${orderCode},payment_reference.eq.${reference}`
        : `payment_reference.eq.${reference}`;
      await supabase
        .from("orders")
        .update({
          payment_status: "paid",
          payment_reference: reference,
          fulfillment_status: "confirmed",
          updated_at: new Date().toISOString(),
        })
        .or(filter);
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
