/**
 * Native WhatsApp Chat / Group + WhatsApp Status Branded Poster sharing
 * for Muabby's Collection footwear products.
 */

export function getProductShareUrl(product) {
  if (typeof window === 'undefined') return `https://muabbys.com/?pair=${encodeURIComponent(product.slug)}`;
  const origin = window.location.origin.includes('localhost')
    ? window.location.origin
    : 'https://muabbys.com';
  return `${origin}/?pair=${encodeURIComponent(product.slug)}`;
}

export function buildProductShareText(product, settings) {
  const storeName = settings?.store_name || "Muabby's Collection";
  const phoneDisplay = settings?.phone_display || '+233 59 753 5543';
  const sizes = (product.sizes || [40, 41, 42, 43, 44, 45]).join(', ');
  const url = getProductShareUrl(product);

  const preLine = product.is_preorder
    ? `PRE-ORDER · ${product.preorder_eta || 'Ready in 5–7 days'}`
    : null;

  return [
    `*${product.name}* — ${storeName}`,
    preLine,
    `Retail: GHS ${product.retail_price} | Wholesale (${product.wholesale_moq || 6}+ pairs): GHS ${product.wholesale_price}/pair`,
    `Sizes: EU ${sizes}`,
    `Order via WhatsApp: ${phoneDisplay}`,
    '',
    `View & order here: ${url}`,
  ]
    .filter((x) => x !== null)
    .join('\n');
}

/**
 * Opens WhatsApp directly with pre-filled message so the user can pick any
 * WhatsApp Chat, Contact, or Group to forward this footwear pair.
 */
export function shareProductToWhatsAppChat(product, settings) {
  const text = buildProductShareText(product, settings);
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function wrapCanvasText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

/**
 * Generates a crisp 1080x1350 branded Muabby's Collection Status Poster (.jpg)
 * ready for WhatsApp Status, WhatsApp Channels, and Group broadcasts.
 */
async function renderStatusPosterFile(product, settings) {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Top Deep Navy Brand Header + Pure Yellow Strip
  ctx.fillStyle = '#0B2E52';
  ctx.fillRect(0, 0, W, 150);
  ctx.fillStyle = '#FFD400';
  ctx.fillRect(0, 150, W, 12);

  try {
    const crest = await loadImage('/brand/muabbys-crest.png');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(48, 28, 94, 94);
    ctx.drawImage(crest, 54, 34, 82, 82);
  } catch {
    // Continue cleanly without crest if blocked
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText("MUABBY'S COLLECTION", 168, 78);
  ctx.fillStyle = '#7DD3FC';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('HANDCRAFTED FOOTWEAR · WHOLESALE & RETAIL', 168, 114);

  // Product Photo Frame
  const imgX = 64;
  const imgY = 200;
  const imgW = W - 128;
  const imgH = 730;
  ctx.fillStyle = '#F7FAFC';
  ctx.fillRect(imgX, imgY, imgW, imgH);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 4;
  ctx.strokeRect(imgX, imgY, imgW, imgH);

  try {
    const prodImg = await loadImage(product.image_url);
    const scale = Math.min(imgW / prodImg.width, imgH / prodImg.height);
    const dw = prodImg.width * scale;
    const dh = prodImg.height * scale;
    ctx.drawImage(prodImg, imgX + (imgW - dw) / 2, imgY + (imgH - dh) / 2, dw, dh);
  } catch {
    // Fallback if external image CORS blocks canvas
  }

  // Category pill (or Yellow Pre-Order pill)
  ctx.fillStyle = product.is_preorder ? '#FFD400' : '#2B9FD9';
  ctx.fillRect(64, 962, product.is_preorder ? 390 : 260, 44);
  ctx.fillStyle = product.is_preorder ? '#0B2E52' : '#FFFFFF';
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText(
    product.is_preorder
      ? `PRE-ORDER · ${String(product.preorder_eta || '5–7 DAYS').toUpperCase()}`
      : String(product.category || 'FOOTWEAR').toUpperCase(),
    84,
    991
  );

  // Product Name
  ctx.fillStyle = '#0B2E52';
  ctx.font = 'bold 46px Georgia, serif';
  const titleLines = wrapCanvasText(ctx, product.name, W - 128);
  titleLines.forEach((ln, idx) => {
    ctx.fillText(ln, 64, 1062 + idx * 54);
  });

  // Retail + Wholesale Pricing Bar
  const priceY = titleLines.length > 1 ? 1148 : 1110;
  ctx.fillStyle = '#EEF8FD';
  ctx.fillRect(64, priceY, W - 128, 92);
  ctx.fillStyle = '#EF232A';
  ctx.fillRect(64, priceY, 10, 92);

  ctx.fillStyle = '#0B2E52';
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.fillText(`GHS ${product.retail_price}`, 96, priceY + 56);

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 26px Arial, sans-serif';
  ctx.fillText(
    `Wholesale (${product.wholesale_moq || 6}+ pairs): GHS ${product.wholesale_price}/pair`,
    340,
    priceY + 54
  );

  // Bottom Material Light-Blue Contact Strip
  ctx.fillStyle = '#2B9FD9';
  ctx.fillRect(0, H - 88, W, 88);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px Arial, sans-serif';
  const phoneDisplay = settings?.phone_display || '+233 59 753 5543';
  ctx.fillText(`WhatsApp to Order: ${phoneDisplay}`, 64, H - 34);
  ctx.fillStyle = '#FFD400';
  ctx.font = 'bold 28px Arial, sans-serif';
  ctx.fillText('muabbys.com', W - 260, H - 34);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
  if (!blob) return null;
  const safeName = String(product.slug || 'muabbys-pair').replace(/[^a-z0-9-_]/gi, '');
  return new File([blob], `${safeName}-status.jpg`, { type: 'image/jpeg' });
}

/**
 * Shares a branded Muabby's image card + caption via the device's native Share Sheet
 * (on mobile, users tap WhatsApp -> My Status, Chat, or Group!).
 * Falls back cleanly to downloading the Status card on desktop browsers.
 */
export async function shareProductToWhatsAppStatus(product, settings) {
  const shareText = buildProductShareText(product, settings);
  const shareUrl = getProductShareUrl(product);

  try {
    const file = await renderStatusPosterFile(product, settings);

    if (
      file &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] })
    ) {
      await navigator.share({
        title: product.name,
        text: shareText,
        files: [file],
      });
      return { ok: true, mode: 'native-file' };
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      await navigator.share({
        title: product.name,
        text: shareText,
        url: shareUrl,
      });
      return { ok: true, mode: 'native-link' };
    }

    // Desktop fallback: download the branded 1080x1350 WhatsApp Status image poster
    if (file) {
      const objUrl = URL.createObjectURL(file);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
      return { ok: true, mode: 'downloaded' };
    }
  } catch (err) {
    if (err?.name === 'AbortError') return { ok: false, cancelled: true };
  }

  shareProductToWhatsAppChat(product, settings);
  return { ok: true, mode: 'whatsapp-link' };
}
