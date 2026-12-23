import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Star, ShoppingBag, Eye, Plus, X, ArrowUpRight } from 'lucide-react';
import { MaskedHeading, DrawSkyRule, EDITORIAL_EASE } from './EditorialReveal';
import { boutiqueAudio } from '../lib/boutiqueAudio';

const ONFOOT_FRAMES = [
  {
    src: '/products/slippers/slipper-48-black-suede-cutout-onfoot.webp',
    caption: 'Black Suede Cutout Slides',
    context: 'Styled with tailored navy trousers',
    matchKey: 'black-suede-cutout',
    pinX: '52%',
    pinY: '66%',
  },
  {
    src: '/products/sandals/sandal-05-black-gold-ahenema-royal.webp',
    caption: 'Black & Gold Royal Ahenema',
    context: 'Traditional engagement & ceremony finish',
    matchKey: 'black-gold-ahenema',
    pinX: '48%',
    pinY: '62%',
  },
  {
    src: '/products/sandals/sandal-08-black-croc-horsebit-strapped.webp',
    caption: 'Croc-Embossed Horsebit Sandals',
    context: 'Clean daytime & smart-casual fit',
    matchKey: 'black-croc-horsebit',
    pinX: '54%',
    pinY: '64%',
  },
  {
    src: '/products/sandals/sandal-07-black-leather-ahenema-royal.webp',
    caption: 'Classic Black Royal Ahenema',
    context: 'Sculpted comfort & heritage detail',
    matchKey: 'black-leather-ahenema',
    pinX: '50%',
    pinY: '65%',
  },
];

const REVIEWS = [
  {
    name: 'Nana Yaw O.',
    city: 'Kumasi',
    buyerType: 'Retail Buyer',
    item: 'Royal Blue & White Cross Slippers',
    itemMeta: 'Size EU 43',
    productImg: '/products/slippers/slipper-17-royal-blue-white-cross.webp',
    productSlug: 'slipper-17-royal-blue-white-cross',
    quote:
      'The leather finish came even cleaner than the photos. Same-day rider delivered right to my office and the EU 43 fit spot on.',
  },
  {
    name: 'Abena Serwaa K.',
    city: 'Accra',
    buyerType: 'Boutique Reseller',
    item: '12-Pair Mixed Wholesale Carton',
    itemMeta: 'EU 40–45 Mixed',
    productImg: '/products/slippers/slipper-10-wholesale-colorful-cross-lineup.webp',
    productSlug: 'slipper-10-wholesale-colorful-cross-lineup',
    quote:
      'Ordered a mixed carton of slippers and horsebit half shoes using the carton builder. Every size from 40 to 45 was packed neatly and sold out in a week.',
  },
  {
    name: 'Kojo Mensah A.',
    city: 'Tema',
    buyerType: 'Wedding Order',
    item: 'Emerald & Gold Royal Ahenema',
    itemMeta: '6 Pairs · Ceremony',
    productImg: '/products/sandals/sandal-06-emerald-gold-adinkra-ahenema.webp',
    productSlug: 'sandal-06-emerald-gold-adinkra-ahenema',
    quote:
      'Bought 6 pairs of royal Ahenema for my brother’s engagement. The gold Adinkra embroidery and suede sole looked genuinely regal in every photo.',
  },
  {
    name: 'Emmanuel Appiah',
    city: 'Takoradi',
    buyerType: 'Retail Buyer',
    item: 'Black & White Patent Chunky Loafers',
    itemMeta: 'Size EU 44',
    productImg: '/products/shoes/shoe-03-black-white-patent-penny-loafer.webp',
    productSlug: 'shoe-03-black-white-patent-penny-loafer',
    quote:
      'Solid lug sole, zero glue marks, and very comfortable for Sunday church and evening events. Waybill arrived next morning cleanly boxed.',
  },
  {
    name: 'Doris Asante',
    city: 'Sunyani',
    buyerType: 'WhatsApp Seller',
    item: 'Navy Blue Trident Cross Slippers',
    itemMeta: '6-Pair Bulk Pack',
    productImg: '/products/slippers/slipper-26-navy-blue-trident-cross.webp',
    productSlug: 'slipper-26-navy-blue-trident-cross',
    quote:
      'Muabby did a quick WhatsApp video check of my 6-pair carton before dispatch. My customers loved the navy trident and white quilted slides.',
  },
  {
    name: 'Fiifi Boateng',
    city: 'Cape Coast',
    buyerType: 'Retail Buyer',
    item: 'Glossy Black Horsebit Half Shoes',
    itemMeta: 'Size EU 44',
    productImg: '/products/half-shoes/half-shoe-03-black-glossy-horsebit.webp',
    productSlug: 'half-shoe-03-black-glossy-horsebit',
    quote:
      'The size guide helped me pick EU 44 and it fits like a glove. Sleek leather finish that pairs effortlessly with both kaftan and chinos.',
  },
];

function ReviewCard({ rev, onInspectProduct }) {
  return (
    <article className="relative overflow-hidden w-[275px] sm:w-[355px] shrink-0 bg-[#2B9FD9] text-white border border-[#1B86BC] shadow-[0_4px_12px_rgba(11,46,82,0.14)] hover:bg-[#2393CB] transition-colors duration-200 flex flex-col justify-between">
      {/* Distinct Crisp Bauhaus Arc & Diagonal Corner Geometry (Different from Footer Hexagons!) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 280"
        preserveAspectRatio="none"
        className="pointer-events-none select-none absolute inset-0 w-full h-full z-0"
      >
        {/* Solid Deep-Navy Diagonal Corner Wedge (Top-Right) */}
        <polygon points="275,0 360,0 360,86" fill="#0B2E52" opacity="0.24" />
        {/* Crisp Concentric Quarter-Circle Arcs (Bottom-Right) */}
        <circle cx="360" cy="220" r="108" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.18" />
        <circle cx="360" cy="220" r="76" fill="none" stroke="#FFD400" strokeWidth="1.75" opacity="0.28" />
        <circle cx="360" cy="220" r="44" fill="#0B2E52" opacity="0.16" />
        {/* Parallel Architectural Diagonal Accent Lines (Left Edge) */}
        <line x1="-12" y1="155" x2="54" y2="89" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.16" />
        <line x1="-12" y1="172" x2="40" y2="120" stroke="#FFD400" strokeWidth="1.5" opacity="0.22" />
      </svg>

      {/* Solid 4px Pure-Yellow Top Material Bar */}
      <div className="relative z-10 h-1 w-full bg-[#FFD400]" />

      <div className="relative z-10 p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        {/* Solid Crisp Rating & Location Header (Zero Transparency, Zero Glass) */}
        <div>
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#1B86BC]">
            <div className="flex items-center gap-0.5 text-[#FFD400]" aria-label="5 out of 5 stars">
              {[0, 1, 2, 3, 4].map((s) => (
                <Star key={s} className="w-3.5 h-3.5 fill-current" />
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
              <ShieldCheck className="w-3.5 h-3.5 text-[#FFD400]" />
              <span>Verified · {rev.city}</span>
            </span>
          </div>

          <p className="mt-3.5 text-xs sm:text-[13px] text-white leading-relaxed font-medium">
            “{rev.quote}”
          </p>

          <div className="mt-3 text-[11px] font-bold text-white">
            — {rev.name}{' '}
            <span className="font-normal text-[#E0F2FE]">· {rev.buyerType}</span>
          </div>
        </div>

        {/* Solid Pure-White Purchased Product Strip (Click to Inspect Exact Pair) */}
        <button
          type="button"
          onClick={() => onInspectProduct?.(rev.productSlug, rev.productImg)}
          className="group w-full text-left bg-white border border-[#1B86BC] hover:border-[#0B2E52] p-2 flex items-center gap-2.5 transition-colors cursor-pointer"
        >
          <img
            src={rev.productImg}
            alt={rev.item}
            loading="lazy"
            className="w-11 h-11 object-cover bg-[#F7FAFC] border border-slate-200 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold text-[#0B2E52] truncate group-hover:text-[#2B9FD9] transition-colors">
              {rev.item}
            </div>
            <div className="text-[10px] text-slate-600 mt-0.5 truncate">{rev.itemMeta}</div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-[#0B2E52] group-hover:text-[#EF232A] shrink-0 transition-colors" />
        </button>
      </div>
    </article>
  );
}

export default function LookbookAndReviews({
  products = [],
  settings,
  pricingMode = 'retail',
  onQuickView,
  onAddToBag,
}) {
  const [openPinIdx, setOpenPinIdx] = useState(null);
  const activeFrames =
    settings?.site_content?.lookbook_frames?.length > 0
      ? settings.site_content.lookbook_frames
      : ONFOOT_FRAMES;
  const activeReviews =
    settings?.site_content?.reviews?.length > 0
      ? settings.site_content.reviews
      : REVIEWS;

  const findProductForFrame = (frame) => {
    return (
      products.find(
        (p) =>
          p.image_url === frame.src ||
          p.onfoot_image_url === frame.src ||
          (p.slug && p.slug.includes(frame.matchKey))
      ) || products[0]
    );
  };

  return (
    <section id="lookbook" className="bg-white border-b border-slate-200 py-8 sm:py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-4">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
              Worn Cleanly · Shop This Look
            </p>
            <MaskedHeading>
              <h2 className="font-editorial text-2xl sm:text-5xl font-medium text-[#0C4A6E] mt-0.5 sm:mt-1">
                From Our Workshop to Your Step
              </h2>
            </MaskedHeading>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md leading-relaxed">
            Tap the red <strong className="text-[#EF232A]">+</strong> pin on any real on-foot portrait to inspect or pack that exact pair straight into your shoebox.
          </p>
        </div>

        <DrawSkyRule className="mt-3 mb-5 sm:mt-5 sm:mb-8" />

        {/* 4 Real On-Foot Lookbook Portraits with Interactive "Shop This Look" Tag Pins */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {activeFrames.map((frame, idx) => {
            const matched = findProductForFrame(frame);
            const isOpen = openPinIdx === idx;
            const displayPrice = matched
              ? pricingMode === 'wholesale'
                ? matched.wholesale_price
                : matched.retail_price
              : 190;

            return (
              <motion.figure
                key={frame.src}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                className="group relative border border-slate-200 bg-white overflow-hidden shadow-xs"
              >
                <div className="relative aspect-[4/5] bg-slate-100 overflow-hidden">
                  <img
                    src={frame.src}
                    alt={frame.caption}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Interactive "Shop This Look" Pin directly on the footwear */}
                  <button
                    type="button"
                    style={{ left: frame.pinX, top: frame.pinY }}
                    onClick={() => {
                      boutiqueAudio.playShelfPickup();
                      setOpenPinIdx(isOpen ? null : idx);
                    }}
                    aria-label={`Shop ${frame.caption}`}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center transition-all duration-250 cursor-pointer z-20 ${
                      isOpen
                        ? 'bg-[#0C4A6E] text-white scale-110'
                        : 'bg-[#EF232A] text-white hover:scale-110 ring-4 ring-white/40'
                    }`}
                  >
                    {isOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-4 h-4" />}
                  </button>

                  {/* Mini "Shop This Look" Floating Card */}
                  <AnimatePresence>
                    {isOpen && matched && (
                      <motion.div
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                        className="absolute inset-x-2.5 bottom-2.5 z-30 bg-white border border-slate-200 shadow-2xl p-2.5"
                      >
                        <div className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#2B9FD9]">
                          Shop This Look
                        </div>
                        <div className="text-xs font-bold text-[#0C4A6E] leading-snug line-clamp-1 mt-0.5">
                          {matched.name}
                        </div>
                        <div className="text-xs font-bold text-[#EF232A] mt-0.5">
                          GHS {displayPrice}
                          <span className="text-[10px] font-normal text-slate-500 ml-1">
                            {pricingMode === 'wholesale' ? '/ pair' : 'Retail'}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => onQuickView?.(matched)}
                            className="py-1.5 border border-slate-200 hover:border-[#0C4A6E] text-[10px] font-bold text-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              const figEl = e.currentTarget.closest('figure');
                              const rect = figEl?.querySelector('img')?.getBoundingClientRect() || null;
                              onAddToBag?.(matched, pricingMode, 42, null, rect);
                              setOpenPinIdx(null);
                            }}
                            className="py-1.5 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-[10px] font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Pack 42</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <figcaption className="p-2 sm:p-3 bg-white border-t border-slate-100 flex items-center justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="text-[11px] sm:text-xs font-bold text-[#0C4A6E] truncate">{frame.caption}</div>
                    <div className="text-[10px] sm:text-[11px] text-slate-500 mt-0.5 truncate">{frame.context}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      boutiqueAudio.playShelfPickup();
                      setOpenPinIdx(isOpen ? null : idx);
                    }}
                    className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#EF232A] hover:underline cursor-pointer"
                  >
                    {isOpen ? 'Close' : 'Shop'}
                  </button>
                </figcaption>
              </motion.figure>
            );
          })}
        </div>
      </div>

      {/* INFINITE AUTO-SCROLLING LIGHT-BLUE CUSTOMER TESTIMONIAL CARDS */}
      <div className="mt-12 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
            Customer &amp; Reseller Stories
          </span>
          <span className="text-[11px] text-slate-400 hidden sm:inline">
            Hover any card to pause
          </span>
        </div>

        <div className="reviews-marquee overflow-hidden py-3">
          <div className="reviews-track gap-4 px-2.5">
            {[...activeReviews, ...activeReviews].map((rev, idx) => (
              <ReviewCard
                key={`${rev.name}-${idx}`}
                rev={rev}
                onInspectProduct={(slug, img) => {
                  const found =
                    products.find((p) => p.slug === slug || p.image_url === img) || products[0];
                  if (found) onQuickView?.(found);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
