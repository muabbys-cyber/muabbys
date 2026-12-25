import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  Users,
  Gift,
  Boxes,
  FileText,
  MessageCircle,
  CheckCircle2,
  Printer,
  ArrowRight,
  Video,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { generateOrderCode, saveOrderToSupabase } from '../lib/supabase';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import { openPrintableProforma } from '../lib/proforma';
import TradeFaqAccordion from '../components/TradeFaqAccordion';
import { DrawSkyRule, MaskedHeading, ScrollFlyIn } from '../components/EditorialReveal';
import { ImageWithSkeleton } from '../components/Skeletons';
import { mergeSiteContent } from '../lib/siteContent';
import PaymentProcessingOverlay from '../components/PaymentProcessingOverlay';
import { friendlyErrorMessage, reportDevError } from '../lib/errorMonitor';
import WhatsAppLogo from '../components/WhatsAppLogo';

const USE_CASES = [
  {
    icon: Boxes,
    tag: 'Retail Partners',
    title: 'Boutique & Reseller Supply',
    desc: 'Monthly mixed-size restock boxes (EU 40–46) with strong resale profit and quick video check before delivery.',
  },
  {
    icon: Users,
    tag: 'Ceremony & Events',
    title: 'Weddings & Groomsmen Sets',
    desc: 'Coordinated Royal Ahenema, sleek patent loafers, or matched leather slippers boxed neatly by individual EU sizes.',
  },
  {
    icon: Gift,
    tag: 'Organizations',
    title: 'Corporate Gifting & Teams',
    desc: 'Executive footwear gift boxes for staff recognition, VIP client hampers, church leadership, and alumni events.',
  },
  {
    icon: Building2,
    tag: 'Hospitality',
    title: 'Hotels, Resorts & Institutions',
    desc: 'Bulk leather palm slippers and durable guest or staff footwear supplied on regular bulk orders.',
  },
];

const PROCUREMENT_STEPS = [
  {
    num: '01',
    icon: FileText,
    title: 'Send Your Request',
    desc: 'Fill the short quote form below or pick mixed styles & sizes in our Wholesale Pack Builder.',
  },
  {
    num: '02',
    icon: ShieldCheck,
    title: 'Price Quote Sent Fast',
    desc: 'Receive a clear Muabby’s Collection Price Quote / Invoice (PDF) within 2 business hours.',
  },
  {
    num: '03',
    icon: Video,
    title: 'WhatsApp Video QC',
    desc: 'We inspect every pair and send a quick video check of your packed carton before sealing.',
  },
  {
    num: '04',
    icon: Truck,
    title: 'Rider or VIP Waybill',
    desc: 'Same-day local rider or next-day VIP / OA / STC parcel delivery across all 16 Ghana regions.',
  },
];

const SECTORS_SERVED = [
  'Boutique Owners',
  'Wedding & Groomsmen Planners',
  'Corporate HR & Gifting',
  'Churches & Fellowships',
  'Hotels & Hospitality',
  'Regional Distributors',
];

export default function CorporateTradePage({ settings, onJumpToWholesale }) {
  const { banners, company, faqs } = mergeSiteContent(settings?.site_content);
  const [form, setForm] = useState({
    company: '',
    contactName: '',
    phone: '',
    email: '',
    category: 'Boutique & Reseller Stock',
    qtyRange: '12–24 Pairs',
    city: 'Accra',
    targetDate: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.company.trim()) return setError('Please enter your company, boutique, or event name.');
    if (!form.contactName.trim()) return setError('Please enter the contact person’s full name.');
    if (!form.phone.trim() || form.phone.trim().length < 9) {
      return setError('Please enter a valid phone / WhatsApp number.');
    }

    setError('');
    setSubmitting(true);

    const refCode = generateOrderCode().replace('MBY-', 'CORP-');
    const estimatedQty =
      form.qtyRange === '6–12 Pairs'
        ? 6
        : form.qtyRange === '12–24 Pairs'
        ? 12
        : form.qtyRange === '25–50 Pairs'
        ? 25
        : 50;

    const payload = {
      order_code: refCode,
      order_type: 'wholesale',
      customer_name: `${form.contactName.trim()} (${form.company.trim()})`,
      customer_phone: form.phone.trim(),
      customer_email: form.email.trim() || null,
      delivery_city: form.city.trim() || 'Ghana',
      delivery_address: `${form.company.trim()} · ${form.category}`,
      notes: [
        `CORPORATE / TRADE INQUIRY`,
        `Category: ${form.category}`,
        `Estimated Volume: ${form.qtyRange}`,
        form.targetDate ? `Target Date: ${form.targetDate}` : '',
        form.notes.trim() ? `Details: ${form.notes.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' | '),
      items: [
        {
          id: 'corporate-quote',
          slug: 'corporate-quote-request',
          name: `${form.category} (${form.qtyRange})`,
          category: 'Corporate / Wholesale',
          mode: 'wholesale',
          size: 'Mixed EU 40–46',
          sizeBreakdown: form.qtyRange,
          qty: estimatedQty,
          unit_price: 0,
          line_total: 0,
          image_url: '/brand/banner-wholesale-stock.webp',
        },
      ],
      subtotal: 0,
      delivery_fee: 0,
      total_amount: 0,
      payment_method: 'whatsapp',
      payment_status: 'pending',
      fulfillment_status: 'new',
    };

    try {
      const res = await saveOrderToSupabase(payload);
      if (!res?.ok) {
        reportDevError('corporate.quoteSave', res?.error || 'Quote save failed', { refCode });
      }
      setSubmitting(false);
      setSubmitted({ ...form, refCode, estimatedQty });
    } catch (err) {
      reportDevError('corporate.quoteSave.catch', err, { refCode });
      setSubmitting(false);
      setError(
        friendlyErrorMessage(
          err,
          'Could not submit your quote right now. Please try again or reach us directly on WhatsApp.'
        )
      );
    }
  };

  const buildCorporateWhatsAppUrl = (data) => {
    const phone = cleanWhatsAppNumber(settings?.whatsapp_number);
    const lines = [
      `Hello ${settings?.store_name || "Muabby's Collection"} Corporate Desk,`,
      `I am submitting an official Corporate / Bulk Trade Inquiry (*${data.refCode}*):`,
      '',
      `Organization / Event: ${data.company}`,
      `Contact Person: ${data.contactName} (${data.phone})`,
      `Inquiry Type: ${data.category}`,
      `Estimated Quantity: ${data.qtyRange}`,
      `Delivery City: ${data.city}`,
      data.targetDate ? `Target Date: ${data.targetDate}` : '',
      data.notes ? `Requirements: ${data.notes}` : '',
      '',
      'Please prepare a formal Proforma Invoice / Wholesale Quote.',
    ].filter(Boolean);
    const text = encodeURIComponent(lines.join('\n'));
    return phone && phone !== '233000000000'
      ? `https://wa.me/${phone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  };

  return (
    <div className="bg-white">
      <PaymentProcessingOverlay
        open={submitting}
        title="Sending Quote Request"
        subtitle="Logging your bulk inquiry with Abigail's Trade Desk..."
      />
      {/* Executive Deep-Navy Corporate Header (Compact Side-by-Side on Mobile & Desktop!) */}
      <section className="relative overflow-hidden bg-[#0B2E52] text-white border-b-4 border-[#EF232A]">
        <svg
          aria-hidden="true"
          viewBox="0 0 380 320"
          className="pointer-events-none select-none absolute top-0 right-0 w-[210px] sm:w-[380px] h-auto opacity-[0.16]"
        >
          <polygon points="180,20 260,66 260,158 180,204 100,158 100,66" fill="#2B9FD9" />
          <polygon points="290,120 360,160 360,240 290,280 220,240 220,160" fill="#EF232A" />
          <polygon points="75,155 135,190 135,260 75,295 15,260 15,190" fill="#FFD400" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-16 grid grid-cols-12 gap-3 sm:gap-8 items-center">
          <ScrollFlyIn direction="left" className="col-span-7">
            <div className="inline-flex items-center gap-1.5 bg-[#EF232A] text-white text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.2em] px-2 sm:px-3 py-0.5 sm:py-1">
              <Briefcase className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">Company &amp; Bulk Orders</span>
            </div>
            <MaskedHeading>
              <h1 className="font-editorial text-[20px] sm:text-5xl font-medium mt-2 sm:mt-4 leading-[1.08]">
                Official Bulk Supply for Companies, Events &amp; Boutiques.
              </h1>
            </MaskedHeading>
            <p className="mt-2 sm:mt-4 text-[11px] sm:text-base text-sky-100/90 max-w-2xl leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
              Get fast price quotes and invoices, order matching wedding or staff gift sets, or open a regular wholesale account with Muabby’s Collection.
            </p>

            <div className="mt-3 sm:mt-6 flex flex-wrap gap-1.5 sm:gap-3">
              <a
                href="#corporate-form"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2 sm:py-3 bg-[#FFD400] hover:bg-[#f2c900] text-[#0B2E52] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Request Quote</span>
              </a>
              <button
                type="button"
                onClick={onJumpToWholesale}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2 sm:py-3 bg-white/15 hover:bg-white text-white hover:text-[#0B2E52] border border-white/30 text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                <span>Carton Builder</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </button>
            </div>
          </ScrollFlyIn>

          {/* Right: Layered Executive Showcase Frame (Abigail / Founder Portrait Side-by-Side on Mobile!) */}
          <ScrollFlyIn direction="right" delay={0.14} className="col-span-5">
            <div className="relative p-1 sm:p-0">
              {/* Crisp Sky-Blue & Pure-Yellow Architectural Pop-Out Backplates */}
              <div className="absolute -top-1 -left-1 sm:-top-3 sm:-left-3 w-12 h-12 sm:w-24 sm:h-24 bg-[#2B9FD9] pointer-events-none" />
              <div className="absolute -bottom-1 -right-1 sm:-bottom-3 sm:-right-3 w-14 h-14 sm:w-28 sm:h-28 border-2 border-[#FFD400] pointer-events-none" />

              <div className="relative bg-white p-1 sm:p-2 shadow-2xl border border-white/40">
                <ImageWithSkeleton
                  src={banners.corporate_founder_image}
                  alt="Muabby's Collection Founder & Corporate Trade Desk"
                  wrapperClassName="w-full aspect-[4/3]"
                  className="w-full h-full object-cover object-top"
                />
                {/* Grounded Executive Trade Guarantee Strip */}
                <div className="mt-1 sm:mt-2 bg-[#EEF8FD] border border-[#B3DFFA] px-2 sm:px-3.5 py-1.5 sm:py-2.5 flex items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] text-[#2B9FD9]">
                      Fast Quote Reply
                    </div>
                    <div className="text-[10px] sm:text-xs font-bold text-[#0B2E52] truncate">
                      {company.corporate_sla}
                    </div>
                  </div>
                  <span className="hidden sm:inline-block px-2 py-1 bg-[#0B2E52] text-[#FFD400] text-[10px] font-bold uppercase shrink-0">
                    6+ Pairs
                  </span>
                </div>
              </div>
            </div>
          </ScrollFlyIn>
        </div>
      </section>

      {/* Sectors Served Strip */}
      <div className="bg-[#EEF8FD] border-b border-[#B3DFFA] py-3.5">
        <ScrollFlyIn className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0B2E52]">
            Sectors We Supply:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {SECTORS_SERVED.map((sec) => (
              <span
                key={sec}
                className="px-2.5 py-1 bg-white border border-sky-200 text-[11px] font-semibold text-[#0B2E52]"
              >
                {sec}
              </span>
            ))}
          </div>
        </ScrollFlyIn>
      </div>

      {/* 4 Corporate Procurement Use-Cases (2-Column on Mobile) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B9FD9]">
          Who We Supply
        </p>
        <MaskedHeading>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B2E52] mt-1">
            Bulk Orders for Shops, Events &amp; Teams
          </h2>
        </MaskedHeading>
        <DrawSkyRule className="mt-4 mb-7" accent />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {USE_CASES.map(({ icon: Icon, tag, title, desc }, idx) => (
            <ScrollFlyIn key={title} delay={idx * 0.08} className="h-full">
              <div className="h-full bg-white border border-slate-200 hover:border-[#2B9FD9] p-4 sm:p-5 flex flex-col gap-2.5 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="w-9 h-9 bg-[#EEF8FD] text-[#0B2E52] flex items-center justify-center">
                    <Icon className="w-4 h-4 text-[#2B9FD9]" />
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#2B9FD9]">{tag}</span>
                </div>
                <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#0B2E52] leading-tight mt-1">
                  {title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
              </div>
            </ScrollFlyIn>
          ))}
        </div>

        {/* 4-Step Corporate Procurement Process Timeline */}
        <div className="mt-12 sm:mt-16 pt-10 border-t border-slate-200">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B9FD9]">
            How Bulk Orders Work
          </p>
          <MaskedHeading>
            <h2 className="font-editorial text-2xl sm:text-4xl font-medium text-[#0B2E52] mt-1 mb-6">
              Four Clear Steps from Quote to Delivery
            </h2>
          </MaskedHeading>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {PROCUREMENT_STEPS.map(({ num, icon: Icon, title, desc }, idx) => (
              <ScrollFlyIn key={num} delay={idx * 0.09} className="h-full">
                <div className="h-full bg-[#F7FAFC] border border-slate-200 border-t-4 border-t-[#FFD400] p-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-editorial text-2xl font-bold text-[#0B2E52]">{num}</span>
                    <Icon className="w-4 h-4 text-[#2B9FD9]" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#0B2E52]">{title}</h3>
                  <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed">{desc}</p>
                </div>
              </ScrollFlyIn>
            ))}
          </div>
        </div>
      </section>

      {/* Corporate Quote & Proforma Inquiry Form */}
      <section id="corporate-form" className="bg-[#F7FAFC] border-y border-slate-200 py-12 sm:py-16">
        <ScrollFlyIn className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="h-1.5 w-full bg-[#FFD400]" />
            <div className="p-5 sm:p-8">
              {submitted ? (
                <div className="text-center py-6 space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="font-editorial text-3xl text-[#0B2E52]">
                    Quote Request Received
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Reference Code <strong className="text-[#0B2E52]">{submitted.refCode}</strong> has been saved with Muabby’s Collection. Send it directly on WhatsApp or print your summary below.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                      href={buildCorporateWhatsAppUrl(submitted)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2"
                    >
                      <WhatsAppLogo className="w-4 h-4" />
                      <span>Send Request on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        openPrintableProforma({
                          title: 'CORPORATE INQUIRY SUMMARY',
                          docCode: submitted.refCode,
                          settings,
                          customer: {
                            name: submitted.contactName,
                            company: submitted.company,
                            phone: submitted.phone,
                            city: submitted.city,
                          },
                          items: [
                            {
                              name: `${submitted.category} (${submitted.qtyRange})`,
                              mode: 'wholesale',
                              sizeBreakdown: 'To be finalized on Proforma',
                              qty: submitted.estimatedQty,
                              unit_price: 0,
                              line_total: 0,
                            },
                          ],
                          subtotal: 0,
                          totalAmount: 0,
                          notes: submitted.notes || `Target Date: ${submitted.targetDate || 'Flexible'}`,
                          paymentNote: 'Final unit wholesale rates will be issued by Muabby’s Trade Desk within 2 business hours.',
                        })
                      }
                      className="px-5 py-3 border border-[#0B2E52] text-[#0B2E52] hover:bg-[#0B2E52] hover:text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Inquiry Sheet</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
                      Bulk &amp; Company Quotes
                    </p>
                    <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#0B2E52] mt-0.5">
                      Request a Price Quote or Official Invoice
                    </h3>
                  </div>

                  {error && (
                    <div className="p-3 bg-[#FEF2F2] border border-rose-200 text-xs text-rose-800">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Company, Boutique or Event Name *
                      </label>
                      <input
                        type="text"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                        placeholder="e.g. Golden Palm Boutique / Mensah Wedding"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Contact Person *
                      </label>
                      <input
                        type="text"
                        value={form.contactName}
                        onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                        placeholder="Full name"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        placeholder="e.g. 024 123 4567"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Official Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Program Type
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
                      >
                        <option>Boutique &amp; Reseller Stock</option>
                        <option>Wedding &amp; Groomsmen Sets</option>
                        <option>Corporate Gifting &amp; Staff</option>
                        <option>Hotel / Hospitality Bulk Supply</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Estimated Volume
                      </label>
                      <select
                        value={form.qtyRange}
                        onChange={(e) => setForm({ ...form, qtyRange: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
                      >
                        <option>6–12 Pairs</option>
                        <option>12–24 Pairs</option>
                        <option>25–50 Pairs</option>
                        <option>50+ Pairs (Distributor)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Delivery City / Region
                      </label>
                      <input
                        type="text"
                        value={form.city}
                        onChange={(e) => setForm({ ...form, city: e.target.value })}
                        placeholder="Accra, Kumasi, Takoradi..."
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Target Delivery Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={form.targetDate}
                        onChange={(e) => setForm({ ...form, targetDate: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Styles, Colors or EU Sizes
                    </label>
                    <textarea
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                      placeholder="Tell us which footwear types (Slippers, Loafers, Half Shoes, Royal Ahenema) or colors you need..."
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-7 py-3.5 bg-[#EF232A] hover:bg-[#D1171E] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                  >
                    {submitting ? 'Sending Request...' : 'Send Quote Request'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </ScrollFlyIn>
      </section>

      {/* Trade Policies & FAQ */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ScrollFlyIn>
          <div className="mb-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B9FD9]">
              Common Bulk Questions
            </p>
            <h2 className="font-editorial text-3xl font-medium text-[#0B2E52] mt-1">
              Invoicing, Delivery &amp; Wholesale Terms
            </h2>
          </div>
          <TradeFaqAccordion faqs={faqs} />
        </ScrollFlyIn>
      </section>
    </div>
  );
}
