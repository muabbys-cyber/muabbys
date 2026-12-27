import React from 'react';
import { ShieldCheck, Truck, Package, Phone, MapPin, Mail, Lock, Smartphone, Ruler, Clock } from 'lucide-react';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import { getStoreCategories } from '../lib/supabase';
import WhatsAppLogo from './WhatsAppLogo';
import BuiltByRbtechs from './BuiltByRbtechs';

export default function Footer({
  settings,
  onNavigate,
  onSelectCategory,
  onOpenTracker,
  onOpenSizeGuide,
  onOpenCookieSettings,
  canInstallApp,
  onInstallApp,
}) {
  const footerCategories = getStoreCategories(settings);
  return (
    <footer id="house" className="relative overflow-hidden bg-[#2B9FD9] text-white border-t-4 border-[#FFD400] pb-24 md:pb-0">
      {/* Corner-Anchored Pure Yellow & White Geometric Background Layer (Visible on Mobile & Desktop!) */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
        {/* TOP-LEFT CORNER: Rotated Pure White & Pure Yellow Squares (Soft + Crisp Wireframes) */}
        <svg
          viewBox="0 0 360 360"
          className="absolute top-0 left-0 w-[230px] sm:w-[360px] h-auto"
        >
          <g className="opacity-[0.18] blur-[0.5px]">
            <rect
              x="-55"
              y="-65"
              width="195"
              height="195"
              rx="34"
              transform="rotate(42 42 32)"
              fill="#FFFFFF"
            />
            <rect
              x="92"
              y="-48"
              width="130"
              height="130"
              rx="24"
              transform="rotate(42 157 17)"
              fill="#FFD400"
            />
          </g>
          <g className="opacity-[0.3]">
            <rect
              x="16"
              y="42"
              width="112"
              height="112"
              rx="20"
              transform="rotate(42 72 98)"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
            <rect
              x="145"
              y="18"
              width="72"
              height="72"
              rx="14"
              transform="rotate(42 181 54)"
              fill="none"
              stroke="#FFD400"
              strokeWidth="2.2"
            />
            <rect
              x="-24"
              y="195"
              width="86"
              height="86"
              rx="16"
              transform="rotate(42 19 238)"
              fill="none"
              stroke="#FFD400"
              strokeWidth="2.2"
            />
          </g>
        </svg>

        {/* BOTTOM-RIGHT CORNER: Clustered Pure White & Pure Yellow Hexagons + Wireframes */}
        <svg
          viewBox="0 0 460 400"
          className="absolute bottom-0 right-0 w-[265px] sm:w-[460px] h-auto"
        >
          <g className="opacity-[0.18] blur-[0.5px]">
            <polygon
              points="280,120 365,168 365,266 280,314 195,266 195,168"
              fill="#FFFFFF"
            />
            <polygon
              points="390,225 465,268 465,354 390,398 315,354 315,268"
              fill="#FFD400"
            />
            <polygon
              points="145,250 212,288 212,365 145,403 78,365 78,288"
              fill="#FFD400"
              opacity="0.88"
            />
            <polygon
              points="375,35 432,68 432,134 375,167 318,134 318,68"
              fill="#FFFFFF"
              opacity="0.85"
            />
          </g>
          <g className="opacity-[0.3]">
            <polygon
              points="215,30 268,60 268,120 215,150 162,120 162,60"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.4"
            />
            <polygon
              points="100,165 142,189 142,237 100,261 58,237 58,189"
              fill="none"
              stroke="#FFD400"
              strokeWidth="2.2"
            />
            <polygon
              points="345,135 408,171 408,243 345,279 282,243 282,171"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
            <polygon
              points="40,285 74,304 74,342 40,361 6,342 6,304"
              fill="none"
              stroke="#FFD400"
              strokeWidth="2.2"
            />
            <polygon
              points="240,270 288,298 288,354 240,382 192,354 192,298"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.2"
            />
          </g>
        </svg>
      </div>

      {/* Elevated Material UI Trust Pillar Cards on Signature Light Blue (2-Column Grid on Mobile) */}
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-7 pb-4 sm:pt-10 sm:pb-6">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-4">
          <div className="bg-white text-slate-900 rounded-xl p-3 sm:p-5 shadow-[0_6px_18px_rgba(12,74,110,0.16)] border border-white/80 flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5">
            <div className="p-2 sm:p-2.5 rounded-lg bg-[#E6F5FD] text-[#1B86BC] shrink-0">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0C4A6E] leading-snug">
                Hand-Inspected Craftsmanship
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-1 leading-relaxed">
                Every pair of slippers, loafers, half shoes, and Ahenema is checked for clean stitching and sole finish before dispatch.
              </p>
            </div>
          </div>

          <div className="bg-white text-slate-900 rounded-xl p-3 sm:p-5 shadow-[0_6px_18px_rgba(12,74,110,0.16)] border border-white/80 flex flex-col sm:flex-row items-start gap-2.5 sm:gap-3.5">
            <div className="p-2 sm:p-2.5 rounded-lg bg-[#FEF2F2] text-[#EF232A] shrink-0">
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0C4A6E] leading-snug">
                Retail &amp; Direct Wholesale
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-1 leading-relaxed">
                Order a single pair for yourself or stock your boutique starting from {settings?.wholesale_min_pairs || 6} mixed-size pairs.
              </p>
            </div>
          </div>

          <div className="col-span-2 md:col-span-1 bg-white text-slate-900 rounded-xl p-3 sm:p-5 shadow-[0_6px_18px_rgba(12,74,110,0.16)] border border-white/80 flex items-start gap-3">
            <div className="p-2 sm:p-2.5 rounded-lg bg-[#E6F5FD] text-[#1B86BC] shrink-0">
              <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h4 className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#0C4A6E] leading-snug">
                Same-Day &amp; Nationwide Delivery
              </h4>
              <p className="text-[11px] sm:text-xs text-slate-600 mt-1 leading-relaxed">
                Fast local rider delivery plus nationwide VIP / OA / STC parcel delivery across Ghana — customers pay rider or parcel fees directly on delivery.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Material Light-Blue Footer Columns (Compact 2-Col Links on Mobile) */}
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7 sm:py-10 grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-8">
        <div className="col-span-2 lg:col-span-1">
          <div className="inline-flex items-center justify-center bg-white rounded-xl px-4 py-3 shadow-[0_6px_18px_rgba(12,74,110,0.18)] mb-4">
            <img
              src="/brand/muabbys-logo-full.webp"
              alt="Muabby's Collection"
              className="h-20 w-auto object-contain"
            />
          </div>
          <p className="text-xs text-white/90 leading-relaxed">
            {settings?.tagline || 'Handcrafted Footwear · Wholesale & Retail'}. Curated slippers, loafers, backless half shoes, and traditional royal sandals.
          </p>
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-3.5 pb-2 border-b border-white/25">
            Footwear
          </h5>
          <ul className="space-y-2.5 text-xs text-white/90 font-medium">
            {footerCategories.map((cat) => (
              <li key={cat}>
                <button
                  onClick={() => {
                    onSelectCategory(cat);
                    document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-[#DDF2FC] transition-colors cursor-pointer"
                >
                  {cat}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h5 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-3.5 pb-2 border-b border-white/25">
            Company &amp; Care
          </h5>
          <ul className="space-y-2.5 text-xs text-white/90 font-medium">
            <li>
              <button
                type="button"
                onClick={() => onNavigate?.('/about')}
                className="hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                About Muabby's Collection
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate?.('/corporate')}
                className="hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                Company &amp; Bulk Quotes
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate?.('/contact')}
                className="hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                Contact Office &amp; Hours
              </button>
            </li>
            <li>
              <button onClick={onOpenTracker} className="hover:text-[#FFD400] transition-colors cursor-pointer">
                Track Your Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate?.('/delivery')}
                className="hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                Delivery &amp; Shipping Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate?.('/returns')}
                className="hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                Returns &amp; Exchanges
              </button>
            </li>
            <li>
              <button
                onClick={onOpenSizeGuide}
                className="inline-flex items-center gap-1.5 hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Shoe Size Guide</span>
              </button>
            </li>
            {canInstallApp && (
              <li className="pt-1">
                <button
                  onClick={onInstallApp}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#0C4A6E] font-bold shadow-sm hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#0B2E52]" />
                  <span>Install Muabby's App</span>
                </button>
              </li>
            )}
          </ul>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <h5 className="text-xs font-bold uppercase tracking-[0.18em] text-white mb-3.5 pb-2 border-b border-white/25">
            Contact Shop
          </h5>
          <div className="bg-white/14 rounded-xl p-4 border border-white/20 space-y-2.5 text-xs text-white">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#DDF2FC] shrink-0 mt-0.5" />
              <span>{settings?.shop_location}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#DDF2FC] shrink-0" />
              <a
                href={`tel:${(settings?.phone_display || '+233597535543').replace(/\s+/g, '')}`}
                className="hover:text-[#FFD400] transition-colors"
              >
                {settings?.phone_display || '+233 59 753 5543'}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#DDF2FC] shrink-0" />
              <a
                href={`mailto:${settings?.email || 'support@muabbys.com'}`}
                className="truncate hover:text-[#FFD400] underline transition-colors"
              >
                {settings?.email || 'support@muabbys.com'}
              </a>
            </div>
            <div className="flex items-start gap-2.5 pt-1.5 border-t border-white/15">
              <Clock className="w-4 h-4 text-[#FFD400] shrink-0 mt-0.5" />
              <span className="text-[11px] text-white/90">Mon–Sat · 8:30 AM – 6:30 PM</span>
            </div>
            <a
              href={`https://wa.me/${cleanWhatsAppNumber(settings?.whatsapp_number || '233597535543')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 w-full py-2 px-3 rounded-lg bg-white text-[#0B2E52] hover:bg-[#EEF8FD] font-bold text-[11px] inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
            >
              <WhatsAppLogo className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      {/* Material Primary-Dark Bottom Bar */}
      <div className="relative z-10 bg-[#1B86BC]/95 border-t border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/90">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-medium">
              © {new Date().getFullYear()} {settings?.store_name || "Muabby's Collection"}. All rights reserved.
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/85">
              <button type="button" onClick={() => onNavigate?.('/privacy')} className="hover:text-[#FFD400] underline-offset-2 hover:underline cursor-pointer">
                Privacy Policy
              </button>
              <button type="button" onClick={() => onNavigate?.('/terms')} className="hover:text-[#FFD400] underline-offset-2 hover:underline cursor-pointer">
                Terms of Service
              </button>
              <button type="button" onClick={() => onNavigate?.('/delivery')} className="hover:text-[#FFD400] underline-offset-2 hover:underline cursor-pointer">
                Delivery
              </button>
              <button type="button" onClick={() => onNavigate?.('/returns')} className="hover:text-[#FFD400] underline-offset-2 hover:underline cursor-pointer">
                Returns
              </button>
              <button type="button" onClick={onOpenCookieSettings} className="hover:text-[#FFD400] underline-offset-2 hover:underline cursor-pointer">
                Cookie Settings
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold">
            <span className="px-2.5 py-1 rounded bg-[#FFCC00] text-slate-950 shadow-2xs">MTN MoMo</span>
            <span className="px-2.5 py-1 rounded bg-[#E60000] text-white shadow-2xs">Telecel Cash</span>
            <span className="px-2.5 py-1 rounded bg-[#0055A5] text-white shadow-2xs">AT Money</span>
            <span className="px-2.5 py-1 rounded bg-slate-900 text-white shadow-2xs">Visa / Mastercard</span>
            <BuiltByRbtechs
              siteName={settings?.store_name || "Muabby's Collection"}
              siteDomain="muabbys.com"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
