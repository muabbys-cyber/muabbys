import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, MessageCircle, Send, CheckCircle2, Navigation, Truck } from 'lucide-react';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import TradeFaqAccordion from '../components/TradeFaqAccordion';
import { MaskedHeading, ScrollFlyIn } from '../components/EditorialReveal';
import { mergeSiteContent } from '../lib/siteContent';
import WhatsAppLogo from '../components/WhatsAppLogo';

export default function ContactPage({ settings }) {
  const { company, faqs } = mergeSiteContent(settings?.site_content);
  const [form, setForm] = useState({ name: '', phone: '', topic: 'Retail Order Help', message: '' });
  const [sent, setSent] = useState(false);

  const phoneClean = cleanWhatsAppNumber(settings?.whatsapp_number);
  const directWa =
    phoneClean && phoneClean !== '233000000000'
      ? `https://wa.me/${phoneClean}`
      : 'https://wa.me/';

  const handleSend = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) return;
    const text = encodeURIComponent(
      `Hello ${settings?.store_name || "Muabby's Collection"},\nName: ${form.name}\nPhone: ${form.phone || 'N/A'}\nTopic: ${form.topic}\n\n${form.message}`
    );
    window.open(
      phoneClean && phoneClean !== '233000000000'
        ? `https://wa.me/${phoneClean}?text=${text}`
        : `https://wa.me/?text=${text}`,
      '_blank',
      'noopener,noreferrer'
    );
    setSent(true);
  };

  return (
    <div className="bg-white">
      {/* Executive Header with Ghana Nationwide Dispatch Card (Compact Side-by-Side on Mobile!) */}
      <section className="relative overflow-hidden bg-[#0B2E52] text-white border-b-4 border-[#FFD400]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-16 grid grid-cols-12 gap-3 sm:gap-8 items-center">
          <ScrollFlyIn direction="left" className="col-span-6 lg:col-span-7">
            <p className="text-[9px] sm:text-[11px] font-bold uppercase tracking-[0.16em] sm:tracking-[0.22em] text-[#FFD400]">
              Official Contact &amp; Showrooms
            </p>
            <MaskedHeading>
              <h1 className="font-editorial text-[20px] sm:text-5xl font-medium mt-1.5 sm:mt-2 leading-tight">
                Talk Directly with Our Shop &amp; Wholesale Team.
              </h1>
            </MaskedHeading>
            <p className="mt-2 sm:mt-3 text-[11px] sm:text-sm text-sky-100/90 max-w-xl leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
              Reach us for same-day local delivery, EU size help, wholesale cartons, or wedding &amp; company bulk orders.
            </p>
          </ScrollFlyIn>

          <ScrollFlyIn direction="right" delay={0.12} className="col-span-6 lg:col-span-5">
            <div className="bg-white text-[#0B2E52] p-2.5 sm:p-5 border-t-4 border-[#2B9FD9] shadow-xl space-y-2 sm:space-y-3">
              <div className="flex items-center justify-between gap-1.5">
                <span className="inline-flex items-center gap-1 text-[9px] sm:text-[11px] font-bold uppercase tracking-wider text-[#2B9FD9] truncate">
                  <Truck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="truncate">Dispatch</span>
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 bg-[#FFD400] text-[#0B2E52] shrink-0">16 Regions</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 text-[10px] sm:text-xs">
                <div className="p-1.5 sm:p-2.5 bg-[#EEF8FD] border border-sky-100">
                  <div className="font-bold">Kumasi Metro</div>
                  <div className="text-[9px] sm:text-[11px] text-slate-600">Same-Day · 2–4 hrs</div>
                </div>
                <div className="p-1.5 sm:p-2.5 bg-[#EEF8FD] border border-sky-100">
                  <div className="font-bold">Accra &amp; Tema</div>
                  <div className="text-[9px] sm:text-[11px] text-slate-600">Same / Next-Day Rider</div>
                </div>
                <div className="hidden sm:block p-2.5 bg-[#F7FAFC] border border-slate-200">
                  <div className="font-bold">Takoradi &amp; Cape Coast</div>
                  <div className="text-[11px] text-slate-600">Next-Day VIP / OA</div>
                </div>
                <div className="hidden sm:block p-2.5 bg-[#F7FAFC] border border-slate-200">
                  <div className="font-bold">Tamale / Sunyani / All</div>
                  <div className="text-[11px] text-slate-600">24–48h STC Waybill</div>
                </div>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  settings?.shop_location || 'Kumasi Ghana'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2 sm:py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-[9px] sm:text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-colors"
              >
                <Navigation className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FFD400] shrink-0" />
                <span>Maps Directions</span>
              </a>
            </div>
          </ScrollFlyIn>
        </div>
      </section>

      {/* 2-Column Contact Details + Direct Message Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left: Official Company Details & Business Hours */}
          <ScrollFlyIn direction="left" className="lg:col-span-5 space-y-4">
            <div className="bg-[#EEF8FD] border border-[#B3DFFA] p-5 sm:p-6 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#0B2E52]">
                Company Office &amp; Dispatch
              </h2>

              <div className="space-y-3.5 text-xs sm:text-[13px] text-slate-700">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#2B9FD9] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B2E52]">Showroom &amp; Dispatch Location</div>
                    <div className="mt-0.5">{settings?.shop_location || 'Kumasi & Nationwide Ghana Delivery'}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#2B9FD9] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B2E52]">Retail &amp; Wholesale Line</div>
                    <div className="mt-0.5">{settings?.phone_display}</div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#2B9FD9] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B2E52]">Official Support Email</div>
                    <a
                      href={`mailto:${settings?.email || 'support@muabbys.com'}`}
                      className="mt-0.5 block text-[#0B2E52] hover:text-[#2B9FD9] underline"
                    >
                      {settings?.email || 'support@muabbys.com'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3 pt-2 border-t border-sky-200">
                  <Clock className="w-4 h-4 text-[#EF232A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-[#0B2E52]">Official Business Hours</div>
                    <div className="mt-1 space-y-0.5 text-xs">
                      <div>{company.business_hours_weekday}</div>
                      <div>{company.business_hours_saturday}</div>
                      <div>{company.business_hours_sunday}</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 bg-white border border-sky-200">
                <img
                  src="/brand/abigail-founder.jpg"
                  alt="Abigail — Muabby's Collection"
                  className="w-12 h-12 rounded-full object-cover object-top border-2 border-[#FFD400] shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#0B2E52]">Direct Line to Abigail &amp; Team</div>
                  <div className="text-[11px] text-slate-600">
                    Fast WhatsApp help for single pairs, EU sizing &amp; wholesale packs
                  </div>
                </div>
              </div>

              <a
                href={directWa}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppLogo className="w-4 h-4" />
                <span>Chat Live on WhatsApp ({settings?.phone_display || '+233 59 753 5543'})</span>
              </a>
            </div>
          </ScrollFlyIn>

          {/* Right: Direct Inquiry Form */}
          <ScrollFlyIn direction="right" delay={0.1} className="lg:col-span-7 bg-white border border-slate-200 p-5 sm:p-7">
            {sent ? (
              <div className="py-10 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="font-editorial text-2xl text-[#0B2E52]">Message Opened in WhatsApp</h3>
                <p className="text-xs text-slate-600">
                  Our team will respond promptly during business hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setForm({ name: '', phone: '', topic: 'Retail Order Help', message: '' });
                  }}
                  className="mt-2 px-4 py-2 border border-slate-300 text-xs font-semibold text-[#0B2E52] cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSend} className="space-y-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
                    Direct Message
                  </p>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-[#0B2E52] mt-0.5">
                    Send Us a Quick Note
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="e.g. 024 123 4567"
                      className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                  <select
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 bg-white focus:outline-none focus:border-[#2B9FD9]"
                  >
                    <option>Retail Order Help</option>
                    <option>Wholesale &amp; Boutique Partnership</option>
                    <option>Corporate / Wedding Bulk Order</option>
                    <option>EU Sizing &amp; Delivery Question</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="How can our team help you today?"
                    className="w-full px-3.5 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to Trade Desk</span>
                </button>
              </form>
            )}
          </ScrollFlyIn>
        </div>

        {/* FAQ Preview */}
        <ScrollFlyIn delay={0.1} className="mt-14 max-w-4xl">
          <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-[#0B2E52] mb-4">
            Common Questions
          </h3>
          <TradeFaqAccordion faqs={faqs} />
        </ScrollFlyIn>
      </section>
    </div>
  );
}
