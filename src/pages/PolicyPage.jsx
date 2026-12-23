import React from 'react';
import { Truck, RotateCcw, ShieldCheck, FileText, ArrowLeft, Mail } from 'lucide-react';
import { MaskedHeading, ScrollFlyIn } from '../components/EditorialReveal';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import WhatsAppLogo from '../components/WhatsAppLogo';

const POLICY_TABS = [
  { path: '/delivery', label: 'Delivery & Shipping', icon: Truck },
  { path: '/returns', label: 'Returns & Exchanges', icon: RotateCcw },
  { path: '/privacy', label: 'Privacy & Cookies', icon: ShieldCheck },
  { path: '/terms', label: 'Terms of Service', icon: FileText },
];

export default function PolicyPage({ currentPath = '/delivery', settings, onNavigate }) {
  const storeName = settings?.store_name || "Muabby's Collection";
  const phoneDisplay = settings?.phone_display || '+233 59 753 5543';
  const email = settings?.email || 'support@muabbys.com';
  const waHref = `https://wa.me/${cleanWhatsAppNumber(settings?.whatsapp_number || '233597535543')}`;

  const activeTab = POLICY_TABS.find((t) => t.path === currentPath) || POLICY_TABS[0];

  const SECTIONS = {
    '/delivery': {
      eyebrow: 'Shipping & Nationwide Delivery',
      title: 'Delivery & Shipping Policy',
      intro:
        'Fast, transparent rider and nationwide parcel delivery across all 16 regions of Ghana — with customers paying delivery fees directly to the rider or parcel station.',
      blocks: [
        {
          heading: '1. How Delivery Fees Work',
          body: 'When you checkout online at muabbys.com, you pay ONLY for your footwear. Local dispatch rider fees and nationwide VIP / OA / STC parcel fees are paid directly by the customer upon delivery or pickup at the parcel station. Shop pickup is completely free.',
        },
        {
          heading: '2. Local Rider Delivery (Kumasi & Accra / Tema)',
          body: 'In-stock orders confirmed before 4:00 PM GMT qualify for same-day or next-day rider dispatch (typically 2–4 hours within Kumasi Metro, and same-day or next-day within Accra & Tema). Our dispatch team calls you before the rider sets off.',
        },
        {
          heading: '3. Nationwide Parcel Delivery (All 16 Regions)',
          body: 'Orders outside Kumasi & Accra — including Takoradi, Cape Coast, Sunyani, Tamale, Ho, Koforidua, Techiman, Wa, and Bolgatanga — are cleanly boxed and sent via VIP Jeoun, OA Travel, or STC Parcel. We send your waybill photo, bus number, and driver contact straight to your WhatsApp.',
        },
        {
          heading: '4. Pre-Order Delivery Timeframes',
          body: 'Pre-Order footwear styles clearly display their estimated ready date (usually 5–7 working days, or the specific note shown on the product). As soon as your Pre-Order pair passes quality inspection, we notify you on WhatsApp and dispatch immediately.',
        },
        {
          heading: '5. Wholesale Carton Video Check',
          body: 'Every wholesale pack (6, 12, or 24+ pairs) is hand-checked for clean finishing and accurate sizes. We send a quick WhatsApp video check of your packed carton before sealing and handing it over for delivery.',
        },
      ],
    },
    '/returns': {
      eyebrow: 'Size Exchanges & Refunds',
      title: 'Returns, Exchanges & Refunds Policy',
      intro:
        'We inspect every pair before boxing so you receive clean, durable footwear. If you need a different size or something isn’t right, we make fixing it simple.',
      blocks: [
        {
          heading: '1. 48-Hour Size Exchanges',
          body: 'If your pair does not fit comfortably, contact us within 48 hours of delivery to exchange it for another available size. Footwear must be completely unworn outdoors, with clean soles, and returned in its original Muabby’s box/packaging.',
        },
        {
          heading: '2. Damaged or Wrong Item Received',
          body: 'If you receive the wrong style, wrong size from what you ordered, or a manufacturing defect, send us a clear photo on WhatsApp (+233 59 753 5543) or email support@muabbys.com within 24 hours. We will replace the pair promptly at zero extra cost to you.',
        },
        {
          heading: '3. Refunds (Paystack / Mobile Money)',
          body: 'If an item you paid for online becomes unavailable or qualifies for a refund, we process your refund back to your Mobile Money wallet or original payment method within 1–3 working days after confirmation.',
        },
        {
          heading: '4. Pre-Order & Custom Bulk / Wedding Orders',
          body: 'Pre-Order items and custom bulk/wedding sets are crafted or reserved specifically to your size list. Deposits on custom production orders are non-refundable once crafting begins, though size adjustments may be accommodated before final dispatch.',
        },
      ],
    },
    '/privacy': {
      eyebrow: 'Your Data & Cookies',
      title: 'Privacy & Cookie Policy',
      intro: `At ${storeName}, we respect your privacy and protect your personal information in line with the Ghana Data Protection Act, 2012 (Act 843).`,
      blocks: [
        {
          heading: '1. Information We Collect',
          body: 'When you place an order, request a bulk quote, or contact us, we collect only the details needed to serve you: your full name, phone/WhatsApp number, delivery city/landmark, optional email address (for receipts & order updates), and your ordered items.',
        },
        {
          heading: '2. How We Use Your Information',
          body: 'We use your details strictly to confirm your order, send receipts and delivery updates via email or WhatsApp, arrange rider or VIP/OA/STC parcel dispatch, and provide customer support. We NEVER sell or rent your contact details to third parties.',
        },
        {
          heading: '3. Safe Online Payments via Paystack',
          body: 'All Mobile Money (MTN MoMo, Telecel Cash, AT Money) and Visa/Mastercard payments are processed securely by Paystack. Muabby’s Collection never sees, handles, or stores your Mobile Money PIN, card number, or CVV.',
        },
        {
          heading: '4. Cookies & Local Storage',
          body: 'We use essential browser storage/cookies to keep your Shoebox bag, saved favorites, and cookie preferences intact while you browse. You can adjust your cookie preference anytime using "Cookie Settings" in our footer.',
        },
        {
          heading: '5. Accessing or Deleting Your Data',
          body: `To request a copy or deletion of your order contact details, email us anytime at ${email} or message us on WhatsApp at ${phoneDisplay}.`,
        },
      ],
    },
    '/terms': {
      eyebrow: 'Store & Trade Terms',
      title: 'Terms of Service',
      intro: `Welcome to ${storeName} (muabbys.com). By browsing or ordering from our website or WhatsApp desk, you agree to these clear, plain-English terms.`,
      blocks: [
        {
          heading: '1. Pricing & Currency',
          body: 'All retail and wholesale prices on muabbys.com are listed in Ghana Cedis (GHS). Wholesale pricing applies automatically starting from 6 pairs (with extra 5% off at 12 pairs and 8% off at 24+ pairs).',
        },
        {
          heading: '2. Order Confirmation & Availability',
          body: 'In-stock pairs are reserved once your Paystack payment is confirmed or your WhatsApp order is confirmed with our team. Pre-Order items are confirmed upon deposit or full payment and delivered within the stated timeframe.',
        },
        {
          heading: '3. Wholesale & Corporate Bulk Orders',
          body: 'Official PDF Price Quotes issued from muabbys.com are valid for 7 days. Corporate and wedding bulk orders may require a 50% deposit to start production or reserve mixed-size stock, with the balance due before final dispatch.',
        },
        {
          heading: '4. Delivery & Risk of Transit',
          body: 'Customers are responsible for providing accurate delivery landmarks and reachable phone numbers, and for paying rider or VIP/OA/STC parcel fees directly upon receipt.',
        },
        {
          heading: '5. Contact & Dispute Resolution',
          body: `If you ever have an issue with any order, please reach Abigail and our team first via WhatsApp (${phoneDisplay}) or ${email} — we resolve almost all inquiries on the same business day.`,
        },
      ],
    },
  };

  const doc = SECTIONS[activeTab.path] || SECTIONS['/delivery'];

  return (
    <div className="bg-white">
      {/* Compact Navy Policy Header */}
      <section className="relative overflow-hidden bg-[#0B2E52] text-white border-b-4 border-[#FFD400]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-200 hover:text-[#FFD400] mb-4 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Shop</span>
          </button>

          <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFD400]">
            {doc.eyebrow}
          </p>
          <MaskedHeading>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium mt-1.5 leading-tight">
              {doc.title}
            </h1>
          </MaskedHeading>
          <p className="mt-3 text-xs sm:text-sm text-sky-100/90 max-w-2xl leading-relaxed">
            {doc.intro}
          </p>

          {/* 4-Policy Instant Switcher Tabs */}
          <div className="mt-6 flex flex-wrap gap-2">
            {POLICY_TABS.map(({ path, label, icon: Icon }) => {
              const active = activeTab.path === path;
              return (
                <button
                  key={path}
                  type="button"
                  onClick={() => onNavigate(path)}
                  className={`px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FFD400] text-[#0B2E52] border-[#FFD400]'
                      : 'bg-white/10 text-white border-white/25 hover:bg-white/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Plain-English Policy Clauses */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-5">
        <div className="text-[11px] text-slate-500">
          Last Updated: December {new Date().getFullYear()} · {storeName} (muabbys.com)
        </div>

        <div className="space-y-4">
          {doc.blocks.map((b, idx) => (
            <ScrollFlyIn key={b.heading} delay={idx * 0.04}>
              <div className="bg-white border border-slate-200 border-l-4 border-l-[#2B9FD9] p-4 sm:p-6">
                <h2 className="font-editorial text-xl sm:text-2xl font-semibold text-[#0B2E52]">
                  {b.heading}
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">{b.body}</p>
              </div>
            </ScrollFlyIn>
          ))}
        </div>

        {/* Direct Support Help Strip */}
        <div className="mt-8 bg-[#EEF8FD] border border-[#B3DFFA] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-sm font-bold text-[#0B2E52]">Have a question about this policy?</div>
            <p className="text-xs text-slate-600 mt-0.5">
              Reach Abigail &amp; our team directly on WhatsApp or email anytime during business hours.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
            >
              <WhatsAppLogo className="w-4 h-4" />
              <span>WhatsApp {phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${email}`}
              className="px-4 py-2.5 bg-white border border-slate-300 hover:border-[#2B9FD9] text-[#0B2E52] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#2B9FD9]" />
              <span>{email}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
