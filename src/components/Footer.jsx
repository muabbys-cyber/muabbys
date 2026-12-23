import React from 'react';
import { ShieldCheck, Truck, Package, Phone, MapPin, Mail, Lock, Smartphone, Ruler, Clock } from 'lucide-react';

export default function Footer({
  settings,
  onNavigate,
  onSelectCategory,
  onOpenTracker,
  onOpenSizeGuide,
  canInstallApp,
  onInstallApp,
}) {
  return (
    <footer id="house" className="relative overflow-hidden bg-[#2B9FD9] text-white border-t-4 border-[#FFD400] pb-24 md:pb-0">
      {/* Aesthetic Low-Opacity Blurred + Crisp Geometric Background Layer */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
        {/* Softly Feathered Pure Yellow & White Architectural Shapes */}
        <svg
          viewBox="0 0 1440 620"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.16] blur-[0.5px]"
        >
          {/* Top-Left Rounded Geometric Frames (White + Yellow) */}
          <rect
            x="-70"
            y="-95"
            width="250"
            height="250"
            rx="42"
            transform="rotate(42 55 30)"
            fill="#FFFFFF"
          />
          <rect
            x="95"
            y="-70"
            width="165"
            height="165"
            rx="30"
            transform="rotate(42 177 12)"
            fill="#FFD400"
          />
          {/* Bottom-Right Clustered Hexagons (White + Yellow) */}
          <polygon
            points="1260,340 1345,388 1345,486 1260,534 1175,486 1175,388"
            fill="#FFFFFF"
          />
          <polygon
            points="1370,445 1445,488 1445,574 1370,618 1295,574 1295,488"
            fill="#FFD400"
          />
          <polygon
            points="1125,470 1192,508 1192,585 1125,623 1058,585 1058,508"
            fill="#FFD400"
            opacity="0.85"
          />
          <polygon
            points="1355,255 1412,288 1412,354 1355,387 1298,354 1298,288"
            fill="#FFFFFF"
            opacity="0.85"
          />
        </svg>

        {/* Crisp Pure Yellow & White Geometric Linework (Zero Blur) */}
        <svg
          viewBox="0 0 1440 620"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full opacity-[0.26]"
        >
          {/* Top-Left Thin Rotated Square Outlines */}
          <rect
            x="10"
            y="45"
            width="135"
            height="135"
            rx="22"
            transform="rotate(42 77 112)"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <rect
            x="155"
            y="10"
            width="86"
            height="86"
            rx="16"
            transform="rotate(42 198 53)"
            fill="none"
            stroke="#FFD400"
            strokeWidth="2"
          />
          <rect
            x="-45"
            y="245"
            width="110"
            height="110"
            rx="20"
            transform="rotate(42 10 300)"
            fill="none"
            stroke="#FFD400"
            strokeWidth="2.2"
          />

          {/* Bottom-Right Crisp Hexagon Wireframes */}
          <polygon
            points="1195,250 1248,280 1248,340 1195,370 1142,340 1142,280"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
          <polygon
            points="1080,385 1122,409 1122,457 1080,481 1038,457 1038,409"
            fill="none"
            stroke="#FFD400"
            strokeWidth="2"
          />
          <polygon
            points="1325,355 1388,391 1388,463 1325,499 1262,463 1262,391"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <polygon
            points="995,500 1028,519 1028,557 995,576 962,557 962,519"
            fill="none"
            stroke="#FFD400"
            strokeWidth="2.2"
          />
          <polygon
            points="1220,490 1268,518 1268,574 1220,602 1172,574 1172,518"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
          />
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
                Fast local rider dispatch plus nationwide parcel delivery across Ghana. Free delivery on orders above GHS {settings?.free_delivery_threshold || 900}.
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
            {['Slippers', 'Shoes', 'Half Shoes', 'Sandals'].map((cat) => (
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
                Corporate &amp; Proforma Quotes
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
                onClick={onOpenSizeGuide}
                className="inline-flex items-center gap-1.5 hover:text-[#FFD400] transition-colors cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>EU / UK / CM Sizing Guide</span>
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
              <span>{settings?.phone_display}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#DDF2FC] shrink-0" />
              <span className="truncate">{settings?.email}</span>
            </div>
            <div className="flex items-start gap-2.5 pt-1.5 border-t border-white/15">
              <Clock className="w-4 h-4 text-[#FFD400] shrink-0 mt-0.5" />
              <span className="text-[11px] text-white/90">Mon–Sat · 8:30 AM – 6:30 PM</span>
            </div>
          </div>
        </div>
      </div>

      {/* Material Primary-Dark Bottom Bar */}
      <div className="relative z-10 bg-[#1B86BC]/95 border-t border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/90">
          <span className="font-medium">
            © {new Date().getFullYear()} {settings?.store_name || "Muabby's Collection"}. All rights reserved.
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
            <span className="px-2.5 py-1 rounded bg-[#FFCC00] text-slate-950 shadow-2xs">MTN MoMo</span>
            <span className="px-2.5 py-1 rounded bg-[#E60000] text-white shadow-2xs">Telecel Cash</span>
            <span className="px-2.5 py-1 rounded bg-[#0055A5] text-white shadow-2xs">AT Money</span>
            <span className="px-2.5 py-1 rounded bg-slate-900 text-white shadow-2xs">Visa / Mastercard</span>
          </div>
          <a
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white text-white hover:text-[#0C4A6E] border border-white/25 font-semibold transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>Shop Manager</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
