/**
 * Opens a clean, print-ready A4 branded Proforma Invoice / Order Receipt
 * that corporate buyers, procurement officers, and resellers can print or Save as PDF.
 */
export function openPrintableProforma({
  title = 'PROFORMA INVOICE / QUOTE',
  docCode,
  settings,
  customer = {},
  items = [],
  subtotal = 0,
  discountAmount = 0,
  deliveryFee = 0,
  totalAmount = 0,
  paymentNote = 'Payment via Paystack (MTN MoMo / Telecel Cash / Card) or Bank Transfer on confirmation.',
  notes = '',
}) {
  const win = window.open('', '_blank', 'width=900,height=980');
  if (!win) {
    alert('Please allow pop-ups in your browser to open the printable quote / invoice.');
    return;
  }

  const today = new Date().toLocaleDateString('en-GH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const origin = window.location.origin;
  const storeName = settings?.store_name || "Muabby's Collection";
  const storeTagline = settings?.tagline || 'Handcrafted Footwear · Wholesale & Retail Trade';
  const shopLocation = settings?.shop_location || 'Kumasi & Nationwide Ghana Delivery';
  const phone = settings?.phone_display || 'Contact via WhatsApp';
  const email = settings?.email || 'support@muabbys.com';

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const rowsHtml = items
    .map(
      (it, idx) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;color:#475569;text-align:center;">${idx + 1}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;">
          <div style="font-weight:700;color:#0B2E52;">${escapeHtml(it.name)}</div>
          <div style="font-size:11px;color:#64748b;margin-top:2px;">${escapeHtml(
            `${it.is_preorder ? `PRE-ORDER (${it.preorder_eta || '5–7 days'}) · ` : ''}${
              it.mode === 'wholesale'
                ? `Wholesale Pack · ${it.sizeBreakdown || 'Mixed EU 40–45'}`
                : `Retail · Size EU ${it.size || 42}`
            }`
          )}</div>
        </td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:600;">${Number(it.qty)}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;">GHS ${Number(it.unit_price).toLocaleString()}</td>
        <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;color:#0B2E52;">GHS ${Number(
          it.line_total ?? it.qty * it.unit_price
        ).toLocaleString()}</td>
      </tr>
    `
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en-GH">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(docCode)} — ${escapeHtml(storeName)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      color: #0f172a;
      background: #f8fafc;
    }
    .sheet {
      max-width: 800px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-top: 6px solid #0B2E52;
      padding: 36px 40px;
    }
    .top-bar {
      height: 4px;
      background: #FFD400;
      margin: -36px -40px 28px -40px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      padding-bottom: 22px;
      border-bottom: 2px solid #e2e8f0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .brand img {
      height: 62px;
      width: auto;
      object-fit: contain;
    }
    .brand-name {
      font-family: Georgia, serif;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #0B2E52;
      text-transform: uppercase;
    }
    .brand-sub {
      font-size: 11px;
      color: #2B9FD9;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      margin-top: 2px;
    }
    .meta {
      text-align: right;
    }
    .doc-badge {
      display: inline-block;
      background: #0B2E52;
      color: #ffffff;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.16em;
      padding: 5px 10px;
      text-transform: uppercase;
    }
    .meta-code {
      font-size: 18px;
      font-weight: 800;
      color: #0B2E52;
      margin-top: 8px;
    }
    .meta-date {
      font-size: 12px;
      color: #475569;
      margin-top: 3px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin: 22px 0 26px 0;
    }
    .info-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 14px 16px;
      font-size: 12px;
      line-height: 1.55;
    }
    .info-label {
      font-size: 10px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.15em;
      color: #2B9FD9;
      margin-bottom: 6px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12.5px;
    }
    thead th {
      background: #0B2E52;
      color: #ffffff;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.14em;
      padding: 10px 8px;
      text-align: left;
    }
    .totals {
      margin-top: 20px;
      margin-left: auto;
      width: 300px;
      font-size: 13px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      color: #334155;
    }
    .totals-grand {
      display: flex;
      justify-content: space-between;
      padding: 10px 12px;
      margin-top: 6px;
      background: #EEF8FD;
      border: 1px solid #2B9FD9;
      font-size: 16px;
      font-weight: 800;
      color: #0B2E52;
    }
    .terms {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid #e2e8f0;
      font-size: 11.5px;
      color: #475569;
      line-height: 1.6;
    }
    .actions {
      max-width: 800px;
      margin: 0 auto 16px auto;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      padding: 10px 18px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      border: none;
      cursor: pointer;
    }
    .btn-print { background: #0B2E52; color: #fff; }
    .btn-close { background: #e2e8f0; color: #0f172a; }
    @media print {
      body { padding: 0; background: #fff; }
      .actions { display: none; }
      .sheet { border: none; border-top: 6px solid #0B2E52; max-width: 100%; padding: 20px 24px; }
      .top-bar { margin: -20px -24px 20px -24px; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn btn-print" onclick="window.print()">Print / Save as PDF</button>
    <button class="btn btn-close" onclick="window.close()">Close</button>
  </div>

  <div class="sheet">
    <div class="top-bar"></div>
    <div class="header">
      <div class="brand">
        <img src="${origin}/brand/muabbys-crest.png" alt="${escapeHtml(storeName)}" />
        <div>
          <div class="brand-name">${escapeHtml(storeName)}</div>
          <div class="brand-sub">${escapeHtml(storeTagline)}</div>
          <div style="font-size:11.5px;color:#475569;margin-top:5px;">
            ${escapeHtml(shopLocation)} · ${escapeHtml(phone)}<br/>
            ${escapeHtml(email)}
          </div>
        </div>
      </div>
      <div class="meta">
        <div class="doc-badge">${escapeHtml(title)}</div>
        <div class="meta-code">${escapeHtml(docCode)}</div>
        <div class="meta-date">Date: ${escapeHtml(today)}</div>
        <div class="meta-date">Validity: 7 Days</div>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-box">
        <div class="info-label">Prepared For</div>
        <div><strong>${escapeHtml(customer.name || 'Valued Client / Boutique Partner')}</strong></div>
        ${customer.company ? `<div>${escapeHtml(customer.company)}</div>` : ''}
        ${customer.phone ? `<div>Phone: ${escapeHtml(customer.phone)}</div>` : ''}
        ${customer.city ? `<div>Location: ${escapeHtml(customer.address ? `${customer.address}, ${customer.city}` : customer.city)}</div>` : ''}
      </div>
      <div class="info-box">
        <div class="info-label">Trade &amp; Dispatch Summary</div>
        <div><strong>Currency:</strong> Ghana Cedis (GHS)</div>
        <div><strong>Quality Check:</strong> Hand-inspected &amp; video-verified before dispatch</div>
        <div><strong>Logistics:</strong> Same-day rider &amp; Nationwide VIP / OA / STC waybill</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width:42px;text-align:center;">#</th>
          <th>Footwear Description</th>
          <th style="width:70px;text-align:center;">Pairs</th>
          <th style="width:110px;text-align:right;">Unit Rate</th>
          <th style="width:120px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row">
        <span>Subtotal</span>
        <span>GHS ${Number(subtotal).toLocaleString()}</span>
      </div>
      ${
        discountAmount > 0
          ? `<div class="totals-row" style="color:#047857;font-weight:600;">
              <span>Volume Trade Discount</span>
              <span>− GHS ${Number(discountAmount).toLocaleString()}</span>
            </div>`
          : ''
      }
      <div class="totals-row">
        <span>Delivery / Rider Fee</span>
        <span>${deliveryFee > 0 ? `GHS ${Number(deliveryFee).toLocaleString()}` : 'Paid to rider on delivery'}</span>
      </div>
      <div class="totals-grand">
        <span>Total Payable</span>
        <span>GHS ${Number(totalAmount).toLocaleString()}</span>
      </div>
    </div>

    <div class="terms">
      <strong>Payment &amp; Terms:</strong> ${escapeHtml(paymentNote)}
      ${notes ? `<br/><strong>Order Notes:</strong> ${escapeHtml(notes)}` : ''}
      <br/><br/>
      <em>Thank you for choosing ${escapeHtml(storeName)} — Ghana's Wholesale &amp; Retail Handcrafted Footwear House.</em>
    </div>
  </div>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
