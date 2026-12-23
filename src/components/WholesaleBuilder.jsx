import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PackageCheck,
  ShoppingBag,
  MessageCircle,
  Plus,
  X,
  RotateCcw,
  Layers,
  TrendingUp,
  CheckCircle2,
  FileText,
  Grid,
  Video,
  Truck,
  BadgePercent,
  Boxes,
  Printer,
} from 'lucide-react';
import { MaskedHeading } from './EditorialReveal';
import { cleanWhatsAppNumber } from '../lib/whatsapp';
import { boutiqueAudio } from '../lib/boutiqueAudio';
import { openPrintableProforma } from '../lib/proforma';

const SIZES = [40, 41, 42, 43, 44, 45];
const CARTON_TIERS = [
  { capacity: 6, name: 'Starter Carton', perk: 'Base Wholesale Rate', extraDiscountPct: 0 },
  { capacity: 12, name: 'Boutique Carton', perk: '+5% Off · Free Local Rider', extraDiscountPct: 5 },
  { capacity: 24, name: 'Master Carton', perk: '+8% Off · Priority Dispatch', extraDiscountPct: 8 },
];

const TRUST_GUARANTEES = [
  { icon: Video, title: 'WhatsApp Video Check', desc: 'Inspect your packed carton on video before dispatch' },
  { icon: Layers, title: 'Mix EU 40–45 Freely', desc: 'Combine slippers, loafers, half shoes & sandals' },
  { icon: Truck, title: 'Nationwide Waybill', desc: 'Same-day local rider + VIP / OA / STC parcel' },
  { icon: BadgePercent, title: 'Direct Workshop Pricing', desc: 'Healthy boutique resale margins built in' },
];

/**
 * Muabby's Trade & Stockroom Wholesale Studio
 * - Deep Ocean (#0C4A6E) architectural trade desk header + 3-step volume discount ladder
 * - 3 One-Click Reseller Starter Packs (cascade live into carton)
 * - Live Animated Carton Tray <-> Itemized Printable Packing Slip toggle
 * - Reseller Profit Estimator & WhatsApp / Shoebox Checkout
 */
export default function WholesaleBuilder({ products = [], settings, onAddWholesaleCarton }) {
  const catalogChoices = useMemo(() => {
    const featured = products.filter((p) => p.featured || p.badge === 'Studio Cutout');
    return featured.length >= 8 ? featured.slice(0, 12) : products.slice(0, 12);
  }, [products]);

  const [tierCap, setTierCap] = useState(6);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedSlug, setSelectedSlug] = useState(catalogChoices[0]?.slug || '');
  const [activeSize, setActiveSize] = useState(42);
  const [cartonTab, setCartonTab] = useState('tray'); // 'tray' | 'manifest'
  const [activePackId, setActivePackId] = useState(null);
  const [cartonHighlighted, setCartonHighlighted] = useState(false);
  const cartonRef = useRef(null);

  const focusAndHighlightCarton = (alwaysScroll = true) => {
    setCartonHighlighted(true);
    clearTimeout(window.__cartonHighlightTimer);
    window.__cartonHighlightTimer = setTimeout(() => setCartonHighlighted(false), 1800);
    if (alwaysScroll || (typeof window !== 'undefined' && window.innerWidth < 1024)) {
      setTimeout(() => {
        cartonRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  };

  // Pre-seed 4 pairs so the carton feels alive immediately
  const [slots, setSlots] = useState(() => {
    const p0 = catalogChoices[0];
    const p1 = catalogChoices[2] || catalogChoices[0];
    const p2 = catalogChoices[3] || catalogChoices[0];
    if (!p0) return [];
    return [
      { uid: 'seed-1', product: p0, size: 41 },
      { uid: 'seed-2', product: p0, size: 42 },
      { uid: 'seed-3', product: p1, size: 43 },
      { uid: 'seed-4', product: p2, size: 42 },
    ];
  });

  const filteredChoices = useMemo(() => {
    if (activeCategory === 'All') return catalogChoices;
    return products.filter((p) => p.category === activeCategory).slice(0, 12);
  }, [catalogChoices, products, activeCategory]);

  const activeProduct =
    filteredChoices.find((p) => p.slug === selectedSlug) ||
    catalogChoices.find((p) => p.slug === selectedSlug) ||
    filteredChoices[0] ||
    catalogChoices[0];

  if (!activeProduct) return null;

  const currentTier = CARTON_TIERS.find((t) => t.capacity === tierCap) || CARTON_TIERS[0];
  const minMoq = settings?.wholesale_min_pairs || 6;
  const isUnlocked = slots.length >= minMoq;
  const fillPct = Math.min(100, Math.round((slots.length / tierCap) * 100));

  const rawWholesale = slots.reduce((s, slot) => s + Number(slot.product.wholesale_price || 0), 0);
  const tierDiscount = Math.round(rawWholesale * (currentTier.extraDiscountPct / 100));
  const finalTotal = Math.max(0, rawWholesale - tierDiscount);
  const retailValue = slots.reduce((s, slot) => s + Number(slot.product.retail_price || 0), 0);
  const resellerProfit = Math.max(0, retailValue - finalTotal);

  const packOnePair = (prod = activeProduct, sz = activeSize) => {
    if (slots.length >= 24) return;
    boutiqueAudio.playShelfPickup();
    if (slots.length >= tierCap) {
      if (tierCap === 6) setTierCap(12);
      else if (tierCap === 12) setTierCap(24);
    }
    setSlots((prev) => [
      ...prev,
      { uid: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, product: prod, size: sz },
    ]);
    focusAndHighlightCarton(false);
  };

  const addFullSizeRun = () => {
    const remainingRoom = Math.max(0, 24 - slots.length);
    const toAdd = SIZES.slice(0, Math.min(6, remainingRoom));
    if (toAdd.length === 0) return;
    boutiqueAudio.playShelfPickup();
    const nextCount = slots.length + toAdd.length;
    if (nextCount > tierCap) {
      setTierCap(nextCount > 12 ? 24 : 12);
    }
    setSlots((prev) => [
      ...prev,
      ...toAdd.map((sz, i) => ({
        uid: `run-${Date.now()}-${i}-${sz}`,
        product: activeProduct,
        size: sz,
      })),
    ]);
    focusAndHighlightCarton(true);
  };

  // 3 One-Click Reseller Starter Packs
  const applyStarterPack = (packType) => {
    boutiqueAudio.playShelfPickup();
    setActivePackId(packType);
    const slippers = products.filter((p) => p.category === 'Slippers');
    const shoes = products.filter((p) => p.category === 'Shoes');
    const halfShoes = products.filter((p) => p.category === 'Half Shoes');
    const ahenema = products.filter((p) => p.slug.includes('ahenema') || p.category === 'Sandals');

    if (packType === 'slippers-6') {
      setTierCap(6);
      const pool = slippers.length >= 3 ? slippers.slice(0, 3) : catalogChoices.slice(0, 3);
      setSlots(
        Array.from({ length: 6 }, (_, i) => ({
          uid: `sp6-${Date.now()}-${i}`,
          product: pool[i % pool.length],
          size: SIZES[i],
        }))
      );
    } else if (packType === 'boutique-12') {
      setTierCap(12);
      const mix = [
        ...(slippers.slice(0, 6)),
        ...(shoes.slice(0, 3)),
        ...(halfShoes.slice(0, 3)),
      ];
      const pool = mix.length >= 6 ? mix : catalogChoices;
      setSlots(
        Array.from({ length: 12 }, (_, i) => ({
          uid: `bm12-${Date.now()}-${i}`,
          product: pool[i % pool.length],
          size: SIZES[i % SIZES.length],
        }))
      );
    } else if (packType === 'ahenema-6') {
      setTierCap(6);
      const pool = ahenema.length >= 2 ? ahenema.slice(0, 3) : catalogChoices.slice(0, 3);
      setSlots(
        Array.from({ length: 6 }, (_, i) => ({
          uid: `ah6-${Date.now()}-${i}`,
          product: pool[i % pool.length],
          size: SIZES[i],
        }))
      );
    }
    setCartonTab('tray');
    focusAndHighlightCarton();
  };

  const removeSlot = (uid) => {
    setSlots((prev) => prev.filter((s) => s.uid !== uid));
  };

  const groupedManifest = useMemo(() => {
    const map = new Map();
    slots.forEach(({ product, size }) => {
      const existing = map.get(product.slug) || { product, counts: {}, totalQty: 0 };
      existing.counts[size] = (existing.counts[size] || 0) + 1;
      existing.totalQty += 1;
      map.set(product.slug, existing);
    });
    return Array.from(map.values()).map((entry) => {
      const breakdown = Object.entries(entry.counts)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([sz, q]) => `EU ${sz}×${q}`)
        .join(', ');
      const discountedUnit = Math.round(
        entry.product.wholesale_price * (1 - currentTier.extraDiscountPct / 100)
      );
      return {
        product: entry.product,
        qty: entry.totalQty,
        sizeBreakdown: breakdown,
        unitPrice: discountedUnit,
        lineTotal: entry.totalQty * discountedUnit,
      };
    });
  }, [slots, currentTier.extraDiscountPct]);

  const whatsappDirectUrl = () => {
    const phone = cleanWhatsAppNumber(settings?.whatsapp_number);
    const lines = [
      `Hello ${settings?.store_name || "Muabby's Collection"},`,
      `I built a custom *${currentTier.name}* (${slots.length} pairs total):`,
      '',
      ...groupedManifest.map(
        (g, idx) =>
          `${idx + 1}. ${g.product.name} (${g.qty} pairs · ${g.sizeBreakdown}) — GHS ${g.lineTotal}`
      ),
      '',
      currentTier.extraDiscountPct > 0 ? `Trade Tier Bonus: ${currentTier.extraDiscountPct}% Off` : '',
      `*Carton Cost: GHS ${finalTotal}*`,
      `Estimated Retail Resale Value: GHS ${retailValue}`,
      '',
      'Please confirm stock & WhatsApp video inspection before dispatch.',
    ].filter(Boolean);
    const text = encodeURIComponent(lines.join('\n'));
    return phone && phone !== '233000000000'
      ? `https://wa.me/${phone}?text=${text}`
      : `https://wa.me/?text=${text}`;
  };

  const displaySlotsCount = Math.max(tierCap, slots.length);
  const emptySlotsCount = Math.max(0, displaySlotsCount - slots.length);

  return (
    <section id="wholesale" className="relative bg-[#F5F8FB] border-y border-slate-200 overflow-hidden">
      {/* DEEP NAVY TRADE & STOCKROOM HEADER BAND */}
      <div className="relative overflow-hidden bg-[#0B2E52] text-white border-b-4 border-[#EF232A]">
        {/* Matching Low-Opacity Blurred + Crisp Geometric Background Layer */}
        <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
          {/* Soft Blurred Depth Shapes (Top-Right Hexagons & Bottom-Left Rotated Squares) */}
          <svg
            viewBox="0 0 1440 540"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full opacity-[0.11] blur-[2px]"
          >
            {/* Top-Right Clustered Hexagons */}
            <polygon
              points="1275,20 1360,68 1360,166 1275,214 1190,166 1190,68"
              fill="#2B9FD9"
            />
            <polygon
              points="1385,120 1455,160 1455,240 1385,280 1315,240 1315,160"
              fill="#EF232A"
              opacity="0.85"
            />
            <polygon
              points="1150,150 1215,188 1215,264 1150,302 1085,264 1085,188"
              fill="#FFD400"
              opacity="0.9"
            />
            {/* Bottom-Left Rounded Geometric Frames */}
            <rect
              x="-75"
              y="335"
              width="240"
              height="240"
              rx="42"
              transform="rotate(42 45 455)"
              fill="#2B9FD9"
              opacity="0.85"
            />
            <rect
              x="95"
              y="390"
              width="155"
              height="155"
              rx="28"
              transform="rotate(42 172 467)"
              fill="#EF232A"
              opacity="0.6"
            />
          </svg>

          {/* Crisp Low-Opacity Geometric Linework */}
          <svg
            viewBox="0 0 1440 540"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full opacity-[0.16]"
          >
            {/* Top-Right Hexagon Wireframes */}
            <polygon
              points="1210,-15 1266,17 1266,81 1210,113 1154,81 1154,17"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
            <polygon
              points="1095,95 1140,121 1140,173 1095,199 1050,173 1050,121"
              fill="none"
              stroke="#FFD400"
              strokeWidth="2.2"
              opacity="0.95"
            />
            <polygon
              points="1335,215 1388,245 1388,305 1335,335 1282,305 1282,245"
              fill="none"
              stroke="#EF232A"
              strokeWidth="2.2"
              opacity="0.85"
            />
            {/* Bottom-Left Thin Rotated Square Outlines */}
            <rect
              x="18"
              y="285"
              width="132"
              height="132"
              rx="22"
              transform="rotate(42 84 351)"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              opacity="0.85"
            />
            <rect
              x="160"
              y="345"
              width="86"
              height="86"
              rx="16"
              transform="rotate(42 203 388)"
              fill="none"
              stroke="#FFD400"
              strokeWidth="2"
              opacity="0.9"
            />
          </svg>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-end">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#EF232A] text-white text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 sm:px-3 py-1">
                <PackageCheck className="w-3.5 h-3.5" />
                <span>Muabby's Trade &amp; Stockroom Desk</span>
              </span>
              <MaskedHeading>
                <h2 className="font-editorial text-2xl sm:text-5xl font-medium text-white mt-2 sm:mt-3 leading-tight">
                  Build a mixed-size wholesale pack in seconds.
                </h2>
              </MaskedHeading>
              <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed mt-2 sm:mt-3 max-w-2xl">
                Built for Ghanaian boutique owners, WhatsApp/Instagram resellers, and wedding/groomsmen planners. Mix any styles across EU 40–45 inside one carton and unlock tiered wholesale discounts automatically.
              </p>
            </div>

            {/* 3-Step Volume Discount Ladder */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-2 sm:gap-2.5">
              {CARTON_TIERS.map((tier) => {
                const active = tierCap === tier.capacity;
                return (
                  <button
                    key={tier.capacity}
                    type="button"
                    onClick={() => {
                      boutiqueAudio.playShelfPickup();
                      setTierCap(tier.capacity);
                      focusAndHighlightCarton();
                    }}
                    className={`p-2.5 sm:p-3.5 border text-left transition-all cursor-pointer ${active
                      ? 'bg-white text-[#0B2E52] border-[#2B9FD9] shadow-lg -translate-y-0.5'
                      : 'bg-[#08223D] text-white border-sky-700/60 hover:border-[#2B9FD9]'
                      }`}
                  >
                    <div className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${active ? 'text-[#2B9FD9]' : 'text-sky-300'}`}>
                      {tier.name.split(' ')[0]}
                    </div>
                    <div className="text-base sm:text-lg font-bold mt-0.5">{tier.capacity} Pairs</div>
                    <div className={`text-[10px] mt-0.5 sm:mt-1 leading-snug line-clamp-2 ${active ? 'text-slate-600' : 'text-sky-100/80'}`}>
                      {tier.perk}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 One-Click Reseller Starter Packs */}
          <div className="mt-5 sm:mt-8 pt-4 sm:pt-6 border-t border-white/15">
            <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFD400] mb-2.5 sm:mb-3 flex items-center gap-2">
              <Boxes className="w-3.5 h-3.5" />
              <span>One-Click Reseller Starter Packs</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => applyStarterPack('slippers-6')}
                className={`group p-3.5 border text-left transition-all cursor-pointer ${activePackId === 'slippers-6'
                  ? 'bg-white text-[#0B2E52] border-[#2B9FD9] ring-2 ring-[#2B9FD9]/60 shadow-lg'
                  : 'bg-white/10 hover:bg-white text-white hover:text-[#0B2E52] border-white/20 hover:border-white'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Fast-Moving Slippers Pack</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-[#EF232A] text-white">6 Pairs</span>
                </div>
                <p className="text-[11px] opacity-80 mt-1">Top-selling daily leather &amp; blue-white slides (EU 40–45)</p>
              </button>

              <button
                type="button"
                onClick={() => applyStarterPack('boutique-12')}
                className={`group p-3.5 border text-left transition-all cursor-pointer ${activePackId === 'boutique-12'
                  ? 'bg-white text-[#0B2E52] border-[#2B9FD9] ring-2 ring-[#2B9FD9]/60 shadow-lg'
                  : 'bg-white/10 hover:bg-white text-white hover:text-[#0B2E52] border-white/20 hover:border-white'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Executive Boutique Mix</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-[#FFD400] text-[#0B2E52]">12 Pairs · -5%</span>
                </div>
                <p className="text-[11px] opacity-80 mt-1">6 Slippers + 3 Loafers + 3 Horsebit Half Shoes (highest margin)</p>
              </button>

              <button
                type="button"
                onClick={() => applyStarterPack('ahenema-6')}
                className={`group p-3.5 border text-left transition-all cursor-pointer ${activePackId === 'ahenema-6'
                  ? 'bg-white text-[#0C4A6E] border-[#2B9FD9] ring-2 ring-[#2B9FD9]/60 shadow-lg'
                  : 'bg-white/10 hover:bg-white text-white hover:text-[#0C4A6E] border-white/20 hover:border-white'
                  }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Wedding &amp; Groomsmen Pack</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-[#EF232A] text-white">6 Pairs</span>
                </div>
                <p className="text-[11px] opacity-80 mt-1">Coordinated Royal Ahenema &amp; sandals run (EU 40–45)</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN INTERACTIVE STOCKROOM BUILDER */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-7 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-start">
          {/* LEFT: Interactive Footwear Picker & EU Size Packer */}
          <div className="lg:col-span-6 bg-white border border-slate-200 p-3.5 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#0C4A6E]">
                Step 1 · Pick Styles to Pack
              </span>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {['All', 'Slippers', 'Shoes', 'Half Shoes', 'Sandals'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2.5 py-1 text-[11px] font-semibold border transition-colors cursor-pointer ${activeCategory === cat
                      ? 'bg-[#2B9FD9] text-white border-[#2B9FD9]'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-[#2B9FD9]'
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {filteredChoices.slice(0, 8).map((prod) => {
                const isPicked = activeProduct.slug === prod.slug;
                return (
                  <button
                    key={prod.slug}
                    type="button"
                    onClick={() => setSelectedSlug(prod.slug)}
                    className={`group p-1.5 border text-left bg-white transition-all cursor-pointer ${isPicked
                      ? 'border-[#0B2E52] ring-1 ring-[#0B2E52] shadow-sm'
                      : 'border-slate-200 hover:border-[#2B9FD9]'
                      }`}
                  >
                    <div className="aspect-square bg-[#F7FAFC] overflow-hidden">
                      <img
                        src={prod.image_url}
                        alt={prod.name}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="text-[10px] font-bold text-[#0C4A6E] truncate mt-1">
                      GHS {prod.wholesale_price}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-slate-200 pt-5 space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={activeProduct.image_url}
                  alt={activeProduct.name}
                  className="w-20 h-20 object-cover bg-[#F7FAFC] border border-slate-200 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#2B9FD9]">
                    {activeProduct.category} · {activeProduct.material}
                  </div>
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-slate-950 leading-tight mt-0.5 truncate">
                    {activeProduct.name}
                  </h3>
                  <div className="mt-1 flex items-center gap-3 text-xs">
                    <span className="font-bold text-[#0B2E52]">
                      Wholesale: GHS {activeProduct.wholesale_price}/pair
                    </span>
                    <span className="text-slate-400 line-through">Retail: GHS {activeProduct.retail_price}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-[0.12em] text-[#0C4A6E]">
                    Step 2 · Tap Size &amp; Drop into Carton
                  </span>
                  <button
                    type="button"
                    onClick={addFullSizeRun}
                    className="text-[11px] font-bold text-[#2B9FD9] hover:text-[#0C4A6E] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>+ Add Full Run (40–45)</span>
                  </button>
                </div>

                <div className="grid grid-cols-6 gap-1.5 mb-3">
                  {SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setActiveSize(sz)}
                      className={`py-2 text-xs font-bold border transition-all cursor-pointer ${activeSize === sz
                        ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                        : 'border-slate-200 text-slate-600 hover:border-slate-400'
                        }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={slots.length >= 24}
                  onClick={() => packOnePair(activeProduct, activeSize)}
                  className="w-full py-3.5 bg-[#2B9FD9] hover:bg-[#1B86BC] disabled:opacity-40 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Drop EU {activeSize} into Wholesale Carton</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: LIVE ANIMATED CARTON TRAY <-> ITEMIZED PACKING SLIP */}
          <div
            ref={cartonRef}
            className={`lg:col-span-6 bg-white border-2 overflow-hidden transition-all duration-300 ${cartonHighlighted
              ? 'border-[#EF232A] ring-4 ring-[#EF232A]/30 shadow-[0_24px_56px_rgba(239,35,42,0.28)] scale-[1.01]'
              : 'border-[#0B2E52] shadow-[0_18px_42px_rgba(11,46,82,0.12)]'
              }`}
          >
            {/* Carton Top Brand Rim + Tray / Packing Slip Toggle */}
            <div className={`text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 transition-colors duration-300 ${cartonHighlighted ? 'bg-[#EF232A]' : 'bg-[#0B2E52]'}`}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-white p-0.5 flex items-center justify-center shrink-0">
                  <img
                    src="/brand/muabbys-crest.webp"
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-[0.16em] flex items-center gap-2">
                    <span>Muabby's {currentTier.name}</span>
                    {cartonHighlighted && (
                      <span className="bg-white text-[#071E36] text-[9px] font-bold px-1.5 py-0.5 leading-none">
                        UPDATED ✓
                      </span>
                    )}
                  </div>
                  <div className={`text-[11px] ${cartonHighlighted ? 'text-sky-100' : 'text-sky-200'}`}>
                    {slots.length} of {tierCap} slots packed
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <div className="inline-flex bg-white/10 p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCartonTab('tray')}
                    className={`px-2.5 py-1 font-semibold inline-flex items-center gap-1 cursor-pointer ${cartonTab === 'tray' ? 'bg-white text-[#0C4A6E]' : 'text-sky-100'
                      }`}
                  >
                    <Grid className="w-3 h-3" />
                    <span>Carton</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartonTab('manifest')}
                    className={`px-2.5 py-1 font-semibold inline-flex items-center gap-1 cursor-pointer ${cartonTab === 'manifest' ? 'bg-white text-[#0C4A6E]' : 'text-sky-100'
                      }`}
                  >
                    <FileText className="w-3 h-3" />
                    <span>Packing Slip</span>
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setSlots([])}
                  title="Empty carton"
                  className="p-1.5 bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Live Unlock Progress Bar */}
            <div className="px-5 pt-3.5 pb-2.5 bg-[#F7FAFC] border-b border-slate-200">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                  {isUnlocked ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">
                        Wholesale Active {currentTier.extraDiscountPct > 0 ? `(Extra ${currentTier.extraDiscountPct}% Off Applied!)` : ''}
                      </span>
                    </>
                  ) : (
                    <span>Add {minMoq - slots.length} more pair(s) to unlock Wholesale Rate</span>
                  )}
                </span>
                <span className="font-bold text-[#0C4A6E]">{fillPct}%</span>
              </div>
              <div className="h-2 bg-slate-200 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${fillPct}%` }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className={`h-full ${isUnlocked ? 'bg-emerald-500' : 'bg-[#0B2E52]'}`}
                />
              </div>
            </div>

            {/* VIEW A: VISUAL ANIMATED CARTON TRAY */}
            {cartonTab === 'tray' ? (
              <div className="p-4 sm:p-5 bg-[#EEF8FD]/55">
                <div
                  className={`grid gap-2.5 ${tierCap === 6
                    ? 'grid-cols-3'
                    : tierCap === 12
                      ? 'grid-cols-4'
                      : 'grid-cols-4 sm:grid-cols-6'
                    }`}
                >
                  <AnimatePresence mode="popLayout">
                    {slots.map((slot) => (
                      <motion.button
                        layout
                        key={slot.uid}
                        type="button"
                        onClick={() => removeSlot(slot.uid)}
                        initial={{ opacity: 0, scale: 0.65, y: -22, rotate: -6 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                        exit={{ opacity: 0, scale: 0.55, y: 12 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                        className="group relative aspect-square bg-white border border-sky-200 hover:border-rose-400 p-1.5 shadow-xs flex flex-col items-center justify-center overflow-hidden cursor-pointer"
                      >
                        <img
                          src={slot.product.image_url}
                          alt={slot.product.name}
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1 left-1 bg-[#0C4A6E]/90 text-white text-[10px] font-bold px-1.5 py-0.5 leading-none">
                          EU {slot.size}
                        </span>
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center justify-center">
                          <X className="w-3 h-3" />
                        </span>
                      </motion.button>
                    ))}
                  </AnimatePresence>

                  {Array.from({ length: emptySlotsCount }).map((_, idx) => (
                    <button
                      key={`empty-${idx}`}
                      type="button"
                      onClick={() => packOnePair(activeProduct, activeSize)}
                      className="aspect-square border border-dashed border-sky-300 bg-white/60 hover:bg-white hover:border-[#0B2E52] flex flex-col items-center justify-center text-sky-400 hover:text-[#0B2E52] transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-[9px] font-semibold uppercase tracking-wider mt-0.5">
                        Slot {slots.length + idx + 1}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* VIEW B: ITEMIZED WHOLESALE PACKING SLIP MANIFEST */
              <div className="p-5 bg-white min-h-[260px] space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold uppercase tracking-wider text-[#0C4A6E]">
                    Itemized Trade Packing Slip
                  </span>
                  <span className="text-slate-500">{slots.length} total pairs</span>
                </div>
                {groupedManifest.length === 0 ? (
                  <p className="text-slate-400 text-center py-10">No pairs packed yet. Pick styles on the left.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {groupedManifest.map((g) => (
                      <div key={g.product.slug} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img src={g.product.image_url} alt="" className="w-10 h-10 object-cover border border-slate-200 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-900 truncate">{g.product.name}</div>
                            <div className="text-[11px] text-slate-500">{g.sizeBreakdown}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-[#0C4A6E]">GHS {g.lineTotal}</div>
                          <div className="text-[10px] text-slate-500">{g.qty} × GHS {g.unitPrice}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Live Reseller Profit Estimator & Checkout Buttons */}
            <div className="p-5 bg-white border-t border-slate-200 space-y-4">
              <div className="grid grid-cols-3 gap-2.5 bg-[#EEF8FD] border border-sky-200 p-3.5 text-center sm:text-left">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Carton Cost</div>
                  <div className="text-lg sm:text-xl font-bold text-[#0C4A6E]">GHS {finalTotal}</div>
                </div>
                <div className="border-x border-sky-200 px-2">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500">Retail Value</div>
                  <div className="text-lg sm:text-xl font-bold text-slate-700">GHS {retailValue}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-emerald-700 font-semibold inline-flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>Est. Profit</span>
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-emerald-700">+GHS {resellerProfit}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onAddWholesaleCarton(groupedManifest, currentTier.name)}
                  className="py-3.5 bg-[#EF232A] hover:bg-[#D1171E] disabled:opacity-40 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Pack Carton to Shoebox</span>
                </button>
                <a
                  href={isUnlocked ? whatsappDirectUrl() : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`py-3.5 border border-[#0C4A6E] text-[#0C4A6E] hover:bg-[#0C4A6E] hover:text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors ${!isUnlocked ? 'opacity-40 pointer-events-none' : ''
                    }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Slip on WhatsApp</span>
                </a>
              </div>

              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => {
                  const baseSub = groupedManifest.reduce(
                    (s, g) => s + g.qty * Number(g.product.wholesale_price || 0),
                    0
                  );
                  const quoteId = `PRO-${Date.now().toString().slice(-6)}`;
                  openPrintableProforma({
                    title: `WHOLESALE PROFORMA · ${currentTier.name.toUpperCase()}`,
                    docCode: quoteId,
                    settings,
                    customer: {
                      name: 'Wholesale / Boutique Partner',
                    },
                    items: groupedManifest.map((g) => ({
                      name: g.product.name,
                      mode: 'wholesale',
                      sizeBreakdown: g.sizeBreakdown,
                      qty: g.qty,
                      unit_price: g.unitPrice,
                      line_total: g.lineTotal,
                    })),
                    subtotal: baseSub,
                    discountAmount: Math.max(0, baseSub - finalTotal),
                    deliveryFee: 0,
                    totalAmount: finalTotal,
                    notes: `${currentTier.name} (${slots.length} mixed pairs). Estimated Retail Value: GHS ${retailValue.toLocaleString()}.`,
                  });
                }}
                className="w-full py-2.5 border border-slate-300 hover:border-[#0B2E52] bg-[#F7FAFC] hover:bg-[#EEF8FD] disabled:opacity-40 text-[#0B2E52] text-[11px] font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#2B9FD9]" />
                <span>Print / Save Official Proforma Quote (PDF)</span>
              </button>
            </div>
          </div>
        </div>

        {/* RESELLER TRUST GUARANTEES BAR (Compact 2-Column Grid on Mobile) */}
        <div className="mt-6 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {TRUST_GUARANTEES.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-white border border-slate-200 p-3 sm:p-4 flex flex-col sm:flex-row items-start gap-2 sm:gap-3"
            >
              <div className="p-2 bg-[#EEF8FD] text-[#0C4A6E] border border-sky-100 shrink-0">
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] sm:text-xs font-bold text-[#0C4A6E] leading-snug">{title}</div>
                <div className="text-[10px] sm:text-[11px] text-slate-600 mt-0.5 leading-snug">{desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
