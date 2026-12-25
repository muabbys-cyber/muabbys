/**
 * Dynamic per-page & per-product SEO + OpenGraph + Schema.org Product JSON-LD manager
 * for Muabby's Collection (https://muabbys.com).
 */

const SITE_URL = 'https://muabbys.com';
const DEFAULT_OG_IMAGE = `${SITE_URL}/brand/banner-wholesale-stock.webp`;

const ROUTE_SEO = {
  '/': {
    title: "Muabby's Collection — Handcrafted Footwear in Ghana | Wholesale & Retail",
    description:
      "Shop 72+ handcrafted leather slippers, classic loafers, backless half shoes, and royal Ghanaian Ahenema sandals at Muabby's Collection. Retail single pairs & wholesale cartons from 6 pairs with nationwide Ghana delivery.",
    image: DEFAULT_OG_IMAGE,
  },
  '/about': {
    title: "About Muabby's Collection — Ghana's Handcrafted Footwear House",
    description:
      "Meet Abigail and discover Muabby's Collection — a Ghanaian wholesale and retail footwear house built on clean leather finishing, honest sizing, and dependable 16-region delivery.",
    image: `${SITE_URL}/brand/banner-personal-wear.webp`,
  },
  '/corporate': {
    title: "Wholesale, Wedding & Corporate Footwear Supply in Ghana | Muabby's Collection",
    description:
      "Order mixed-size wholesale footwear cartons from 6 pairs, wedding groomsmen Ahenema sets, or corporate gifts in Ghana. Fast official quotes & invoices within 2 hours.",
    image: `${SITE_URL}/brand/corporate-founder.webp`,
  },
  '/contact': {
    title: "Contact Muabby's Collection — WhatsApp (+233 59 753 5543) & Ghana Delivery",
    description:
      "Talk directly with Abigail & our shop team for same-day local rider delivery, nationwide VIP/OA/STC parcel orders, size help, or wholesale bulk footwear across Ghana.",
    image: `${SITE_URL}/brand/abigail-founder.jpg`,
  },
  '/delivery': {
    title: "Delivery & Shipping Policy (All 16 Regions of Ghana) | Muabby's Collection",
    description:
      "Same-day local rider delivery in Kumasi & Accra plus next-day VIP, OA & STC parcel delivery across all 16 regions of Ghana. Customers pay rider/parcel fees directly on delivery.",
    image: DEFAULT_OG_IMAGE,
  },
  '/returns': {
    title: "Returns, Size Exchanges & Refunds Policy | Muabby's Collection Ghana",
    description:
      "48-hour unworn size exchange policy, wholesale carton WhatsApp video checks before dispatch, and clear Paystack / MoMo refund guidelines at Muabby's Collection.",
    image: DEFAULT_OG_IMAGE,
  },
  '/privacy': {
    title: "Privacy & Cookie Policy | Muabby's Collection Ghana",
    description:
      "How Muabby's Collection protects your order details under Ghana's Data Protection Act, Paystack payment security, and your cookie preferences.",
    image: DEFAULT_OG_IMAGE,
  },
  '/terms': {
    title: "Terms of Service | Muabby's Collection Ghana",
    description:
      "Plain-English retail, wholesale (6/12/24+ pairs), Pre-Order, and corporate order terms for Muabby's Collection (muabbys.com).",
    image: DEFAULT_OG_IMAGE,
  },
};

function upsertMeta(attr, key, content) {
  if (typeof document === 'undefined' || !content) return;
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(url) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function updateRouteSeo(pathname = '/', activeProduct = null) {
  if (typeof document === 'undefined') return;

  if (activeProduct) {
    const imgUrl = activeProduct.image_url?.startsWith('http')
      ? activeProduct.image_url
      : `${SITE_URL}${activeProduct.image_url || '/brand/banner-personal-wear.webp'}`;
    const pageUrl = `${SITE_URL}/?pair=${encodeURIComponent(activeProduct.slug)}`;
    const preLabel = activeProduct.is_preorder
      ? `Pre-Order (${activeProduct.preorder_eta || 'Ready in 5–7 days'}) · `
      : '';
    const title = `${activeProduct.name} — GHS ${activeProduct.retail_price} | Muabby's Collection Ghana`;
    const description = `${preLabel}${activeProduct.name} (${activeProduct.category}). Retail GHS ${activeProduct.retail_price} · Wholesale (${activeProduct.wholesale_moq || 6}+ pairs) GHS ${activeProduct.wholesale_price}/pair. Order on WhatsApp +233 59 753 5543 or Paystack MoMo.`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', pageUrl);
    upsertMeta('property', 'og:image', imgUrl);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', imgUrl);
    upsertCanonical(pageUrl);

    // Dynamic Schema.org Product JSON-LD for Google Rich Results & AI Shopping
    let ld = document.getElementById('muabbys-product-jsonld');
    if (!ld) {
      ld = document.createElement('script');
      ld.id = 'muabbys-product-jsonld';
      ld.type = 'application/ld+json';
      document.head.appendChild(ld);
    }
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: activeProduct.name,
      image: [imgUrl],
      description: activeProduct.description || description,
      sku: activeProduct.slug,
      category: activeProduct.category,
      brand: {
        '@type': 'Brand',
        name: "Muabby's Collection",
      },
      offers: {
        '@type': 'Offer',
        url: pageUrl,
        priceCurrency: 'GHS',
        price: Number(activeProduct.retail_price || 0),
        priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
        itemCondition: 'https://schema.org/NewCondition',
        availability: activeProduct.is_preorder
          ? 'https://schema.org/PreOrder'
          : activeProduct.in_stock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'Organization',
          name: "Muabby's Collection",
          url: SITE_URL,
        },
        shippingDetails: {
          '@type': 'OfferShippingDetails',
          shippingRate: {
            '@type': 'MonetaryAmount',
            value: '0',
            currency: 'GHS',
          },
          shippingDestination: {
            '@type': 'DefinedRegion',
            addressCountry: 'GH',
          },
          deliveryTime: {
            '@type': 'ShippingDeliveryTime',
            handlingTime: {
              '@type': 'QuantitativeValue',
              minValue: activeProduct.is_preorder ? 5 : 0,
              maxValue: activeProduct.is_preorder ? 7 : 1,
              unitCode: 'DAY',
            },
            transitTime: {
              '@type': 'QuantitativeValue',
              minValue: 0,
              maxValue: 2,
              unitCode: 'DAY',
            },
          },
        },
        hasMerchantReturnPolicy: {
          '@type': 'MerchantReturnPolicy',
          applicableCountry: 'GH',
          returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
          merchantReturnDays: 2,
          returnMethod: 'https://schema.org/ReturnByMail',
          returnFees: 'https://schema.org/FreeReturn',
        },
      },
    });
    return;
  }

  // Remove stale product JSON-LD when closing Quick View
  const oldLd = document.getElementById('muabbys-product-jsonld');
  if (oldLd) oldLd.remove();

  const meta = ROUTE_SEO[pathname] || ROUTE_SEO['/'];
  const canonicalUrl = pathname === '/' ? `${SITE_URL}/` : `${SITE_URL}${pathname}`;

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:image', meta.image);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'twitter:image', meta.image);
  upsertCanonical(canonicalUrl);
}
