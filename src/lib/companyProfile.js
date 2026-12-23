/**
 * Opens a crisp 1-page printable A4 Official Company Profile for Muabby's Collection
 * that corporate buyers, wedding planners, and boutique partners can print or Save as PDF.
 */
export function openCompanyProfilePdf(settings, productCount = 72) {
  const win = window.open('', '_blank', 'width=900,height=980');
  if (!win) {
    alert('Please allow pop-ups in your browser to view the printable Company Profile.');
    return;
  }

  const origin = window.location.origin;
  const storeName = settings?.store_name || "Muabby's Collection";
  const tagline = settings?.tagline || 'Handcrafted Footwear · Wholesale & Retail Trade';
  const location = settings?.shop_location || 'Kumasi & Nationwide Ghana Delivery';
  const phone = settings?.phone_display || 'Contact via WhatsApp';
  const email = settings?.email || 'support@muabbys.com';
  const year = new Date().getFullYear();

  const esc = (s) =>
    String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const html = `<!DOCTYPE html>
<html lang="en-GH">
<head>
  <meta charset="UTF-8" />
  <title>Company Profile — ${esc(storeName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; padding: 28px; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; color: #0f172a; background: #f8fafc; }
    .actions { max-width: 800px; margin: 0 auto 14px auto; display: flex; justify-content: flex-end; gap: 10px; }
    .btn { padding: 10px 18px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; border: none; cursor: pointer; }
    .btn-primary { background: #0B2E52; color: #fff; }
    .btn-close { background: #e2e8f0; color: #0f172a; }
    .sheet { max-width: 800px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; overflow: hidden; }
    .hero { background: #0B2E52; color: #fff; padding: 32px 38px; border-bottom: 5px solid #FFD400; display: flex; justify-content: space-between; align-items: center; gap: 20px; }
    .brand { display: flex; align-items: center; gap: 16px; }
    .brand-logo { background: #fff; padding: 8px; border-radius: 6px; width: 68px; height: 68px; display: flex; align-items: center; justify-content: center; }
    .brand-logo img { max-width: 100%; max-height: 100%; object-fit: contain; }
    .brand-title { font-family: Georgia, serif; font-size: 26px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    .brand-sub { font-size: 11px; color: #7DD3FC; text-transform: uppercase; letter-spacing: 0.16em; font-weight: 700; margin-top: 4px; }
    .badge { background: #FFD400; color: #0B2E52; font-size: 10px; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; padding: 6px 12px; }
    .body { padding: 30px 38px; }
    h2 { font-family: Georgia, serif; font-size: 20px; color: #0B2E52; margin: 0 0 8px 0; }
    p { font-size: 12.5px; line-height: 1.65; color: #334155; margin: 0 0 14px 0; }
    .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 20px 0 24px 0; }
    .stat { background: #EEF8FD; border: 1px solid #B3DFFA; padding: 12px; }
    .stat-num { font-family: Georgia, serif; font-size: 22px; font-weight: 700; color: #0B2E52; }
    .stat-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #2B9FD9; margin-top: 3px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 22px; }
    .card { border: 1px solid #e2e8f0; padding: 14px 16px; background: #fff; }
    .card-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.14em; color: #0B2E52; margin-bottom: 6px; border-bottom: 2px solid #FFD400; padding-bottom: 5px; display: inline-block; }
    ul { margin: 6px 0 0 0; padding-left: 16px; font-size: 12px; color: #334155; line-height: 1.7; }
    .footer-bar { background: #2B9FD9; color: #fff; padding: 18px 38px; display: flex; justify-content: space-between; align-items: center; font-size: 11.5px; }
    @media print {
      body { padding: 0; background: #fff; }
      .actions { display: none; }
      .sheet { border: none; max-width: 100%; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn btn-primary" onclick="window.print()">Print / Save Company Profile (PDF)</button>
    <button class="btn btn-close" onclick="window.close()">Close</button>
  </div>
  <div class="sheet">
    <div class="hero">
      <div class="brand">
        <div class="brand-logo"><img src="${origin}/brand/muabbys-crest.png" alt="${esc(storeName)}" /></div>
        <div>
          <div class="brand-title">${esc(storeName)}</div>
          <div class="brand-sub">${esc(tagline)}</div>
        </div>
      </div>
      <div class="badge">Company Profile · ${year}</div>
    </div>

    <div class="body">
      <h2>Executive Overview</h2>
      <p>
        <strong>${esc(storeName)}</strong> is a Ghanaian wholesale and retail footwear house dedicated to handcrafted leather palm slippers, formal dress loafers, backless half shoes, and traditional royal Ahenema sandals. We bridge authentic craftsmanship with structured commercial supply — serving everyday retail customers, regional boutiques, wedding parties, churches, hotels, and corporate gifting programs across all 16 regions of Ghana.
      </p>

      <div class="grid-4">
        <div class="stat"><div class="stat-num">${productCount}+</div><div class="stat-lbl">Active Styles</div></div>
        <div class="stat"><div class="stat-num">6 Pairs</div><div class="stat-lbl">Wholesale MOQ</div></div>
        <div class="stat"><div class="stat-num">16</div><div class="stat-lbl">Ghana Regions</div></div>
        <div class="stat"><div class="stat-num">EU 40–46</div><div class="stat-lbl">Mixed Sizes</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-title">Core Footwear Divisions</div>
          <ul>
            <li><strong>Palm Slippers &amp; Slides:</strong> Hand-cut leather, suede, denim &amp; cross-strap daily designs.</li>
            <li><strong>Loafers &amp; Dress Shoes:</strong> Patent, suede, horsebit &amp; chunky lug-sole formal styles.</li>
            <li><strong>Backless Half Shoes:</strong> Executive slip-on mules for kaftans, suits &amp; smart casual wear.</li>
            <li><strong>Sandals &amp; Royal Ahenema:</strong> Contoured cork sandals &amp; beaded royal Adinkra heritage craft.</li>
          </ul>
        </div>

        <div class="card">
          <div class="card-title">Wholesale &amp; Corporate Trade Terms</div>
          <ul>
            <li><strong>Starter Carton (6 Pairs):</strong> Base direct wholesale pricing, mix styles &amp; sizes freely.</li>
            <li><strong>Boutique Carton (12 Pairs):</strong> Extra 5% volume discount + free local rider dispatch.</li>
            <li><strong>Master Carton (24+ Pairs):</strong> Extra 8% volume discount + priority nationwide waybill.</li>
            <li><strong>Quality Guarantee:</strong> Hand-inspected finishing + WhatsApp video check before dispatch.</li>
          </ul>
        </div>
      </div>

      <div class="card" style="background:#F7FAFC;display:flex;align-items:center;gap:16px;">
        <img src="${origin}/brand/abigail-founder.jpg" alt="Abigail — Founder" style="width:68px;height:68px;border-radius:50%;object-fit:cover;object-position:top;border:3px solid #FFD400;flex-shrink:0;" />
        <div>
          <div class="card-title">Founder’s Promise &amp; Payment Options</div>
          <p style="margin-bottom:0;">
            Led by <strong>Abigail</strong>, we issue official price quotes &amp; invoices for boutiques, weddings, hotels, and corporate teams across Ghana. Accepted payments: <strong>Paystack (MTN MoMo, Telecel Cash, AT Money, Visa &amp; Mastercard)</strong>, direct Mobile Money, and Bank Transfer.
          </p>
        </div>
      </div>
    </div>

    <div class="footer-bar">
      <div><strong>${esc(location)}</strong> · Mon–Sat: 8:30 AM – 6:30 PM</div>
      <div>${esc(phone)} · ${esc(email)}</div>
    </div>
  </div>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
