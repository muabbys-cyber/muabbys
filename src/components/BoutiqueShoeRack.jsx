import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShoppingBag, Eye, ZoomIn, Ruler, MessageCircle, Heart } from 'lucide-react';
import { MaskedHeading, DrawSkyRule, EDITORIAL_EASE } from './EditorialReveal';
import { boutiqueAudio } from '../lib/boutiqueAudio';
import { buildQuickProductWhatsAppUrl } from '../lib/whatsapp';
import { shareProductToWhatsAppChat } from '../lib/shareProduct';
import WhatsAppLogo from './WhatsAppLogo';

// Exact pixel-measured clear zones strictly ABOVE each white/oak shelf in boutique-shoe-rack.webp (1672x941)
const SHELF_CONFIG = [
  {
    id: 'shelf-1',
    tag: 'SHELF 01 · SLIPPERS',
    topPct: '2.5%',
    bottomPct: '73.2%',
    labelTopPct: '27.7%',
  },
  {
    id: 'shelf-2',
    tag: 'SHELF 02 · LOAFERS & HALF SHOES',
    topPct: '30.2%',
    bottomPct: '51.0%',
    labelTopPct: '50.2%',
  },
  {
    id: 'shelf-3',
    tag: 'SHELF 03 · SANDALS & ROYAL AHENEMA',
    topPct: '52.8%',
    bottomPct: '28.6%',
    labelTopPct: '72.5%',
  },
];

const PER_SHELF = 4;

export default function BoutiqueShoeRack({
  products = [],
  settings,
  pricingMode = 'retail',
  onChangePricingMode,
  activeOccasionLabel = null,
  onClearOccasion,
  onAddToBag,
  onQuickView,
  onOpenSizeGuide,
  savedSlugs = [],
  onToggleSave,
}) {
  const [shelfPages, setShelfPages] = useState({ 'shelf-1': 0, 'shelf-2': 0, 'shelf-3': 0 });
  const [selectedSlug, setSelectedSlug] = useState('slipper-17-royal-blue-white-cross');
  const [hoveredSlug, setHoveredSlug] = useState(null);
  const [selectedSize, setSelectedSize] = useState(42);
  const [showOnFoot, setShowOnFoot] = useState(false);
  const [loupe, setLoupe] = useState({ active: false, x: 50, y: 50, px: 0, py: 0 });
  const itemRefs = useRef({});
  const benchImgRef = useRef(null);
  const roomRef = useRef(null);

  // Bidirectional Scroll-Driven "Walk Through the Boutique Doorway" Physics
  // Works symmetrically both when scrolling DOWN from Hero (0 -> 0.5) AND scrolling UP from Footer (1 -> 0.5)
  const { scrollYProgress } = useScroll({
    target: roomRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });

  // Pocket doors open smoothly as you step in from top OR bottom, stay wide open while inside the room
  const leftDoorX = useTransform(smoothProgress, [0.02, 0.24, 0.76, 0.98], ['0%', '-102%', '-102%', '0%']);
  const rightDoorX = useTransform(smoothProgress, [0.02, 0.24, 0.76, 0.98], ['0%', '102%', '102%', '0%']);
  const doorOpacity = useTransform(smoothProgress, [0.02, 0.2, 0.26, 0.74, 0.8, 0.98], [0.96, 0.88, 0, 0, 0.88, 0.96]);

  // Subtle architectural room depth settle (steps forward as doorway opens!)
  const roomScale = useTransform(smoothProgress, [0.04, 0.26, 0.74, 0.96], [0.955, 1, 1, 0.955]);
  const ceilingShadow = useTransform(smoothProgress, [0.05, 0.28, 0.72, 0.95], [0.32, 0.08, 0.08, 0.32]);

  const shelfPools = useMemo(() => {
    const bySort = (list) => [...list].sort((a, b) => (a.sort_order || 100) - (b.sort_order || 100));
    const slippers = bySort(products.filter((p) => p.category === 'Slippers'));
    const shoesAndHalf = bySort(
      products.filter((p) => p.category === 'Shoes' || p.category === 'Half Shoes')
    );
    const sandals = bySort(products.filter((p) => p.category === 'Sandals'));

    return {
      'shelf-1': slippers.length ? slippers : products.slice(0, 8),
      'shelf-2': shoesAndHalf.length ? shoesAndHalf : products.slice(0, 8),
      'shelf-3': sandals.length >= PER_SHELF ? sandals : [...sandals, ...slippers.slice(4, 8)],
    };
  }, [products]);

  const activeProduct =
    products.find((p) => p.slug === selectedSlug) ||
    shelfPools['shelf-1'][0] ||
    products[0];

  // Track which column (0..3) the focused pair sits in for the overhead Gallery Spotlight Cone
  const focusedSlug = hoveredSlug || selectedSlug;
  const spotlightCol = useMemo(() => {
    for (const shelf of SHELF_CONFIG) {
      const pool = shelfPools[shelf.id] || [];
      const page = shelfPages[shelf.id] || 0;
      const visible = pool.slice(page * PER_SHELF, page * PER_SHELF + PER_SHELF);
      const colIdx = visible.findIndex((s) => s.slug === focusedSlug);
      if (colIdx >= 0) return colIdx;
    }
    return 1;
  }, [shelfPools, shelfPages, focusedSlug]);

  if (!activeProduct) return null;

  const isSaved = savedSlugs.includes(activeProduct.slug);

  const pageShelf = (shelfId, delta) => {
    boutiqueAudio.playShelfPickup();
    const pool = shelfPools[shelfId] || [];
    const maxPage = Math.max(0, Math.ceil(pool.length / PER_SHELF) - 1);
    setShelfPages((prev) => ({
      ...prev,
      [shelfId]: (prev[shelfId] + delta + maxPage + 1) % (maxPage + 1),
    }));
  };

  const handleLoupeMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    setLoupe({
      active: true,
      x: (px / rect.width) * 100,
      y: (py / rect.height) * 100,
      px,
      py,
    });
  };

  const benchImg =
    showOnFoot && activeProduct.onfoot_image_url ? activeProduct.onfoot_image_url : activeProduct.image_url;
  const activePrice =
    pricingMode === 'wholesale' ? activeProduct.wholesale_price : activeProduct.retail_price;

  return (
    <section
      id="shoe-rack"
      ref={roomRef}
      className="relative overflow-hidden border-y border-[#CFC6BA]"
      style={{
        background: 'linear-gradient(180deg, #F3EFE9 0%, #E8E1D7 68%, #DFD7CC 86%, #D3C6B6 100%)',
      }}
    >
      {/* ARCHITECTURAL ROOM ARCHITECTURE: Ceiling Cornice, Recessed Spotlights, Wall Trim & Travertine Floor */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {/* Top Architectural Ceiling Molding Bar */}
        <div className="h-3 w-full bg-gradient-to-b from-[#0C4A6E] via-[#2B9FD9]/40 to-transparent opacity-30" />

        {/* Subtle Recessed Boutique Ceiling Spotlight Cones */}
        <div
          className="absolute inset-x-0 top-0 h-56 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 18% 70% at 18% 0%, rgba(255,250,240,0.95) 0%, transparent 72%), radial-gradient(ellipse 18% 70% at 44% 0%, rgba(255,250,240,0.95) 0%, transparent 72%), radial-gradient(ellipse 18% 70% at 72% 0%, rgba(255,250,240,0.9) 0%, transparent 72%)',
          }}
        />

        {/* Continuous Architectural White Baseboard + Pale Travertine Boutique Floor (aligned flush with rack baseboard!) */}
        <div className="absolute inset-x-0 bottom-0 h-[108px] sm:h-[122px]">
          {/* Baseboard Molding */}
          <div className="h-5 bg-gradient-to-b from-[#F5F2ED] to-[#ECE7E0] border-t border-[#CDC2B3] border-b border-[#C4B7A6]" />
          {/* Travertine Tile Floor */}
          <div
            className="h-full w-full"
            style={{
              background: 'linear-gradient(180deg, #D8CBB9 0%, #CFC2B0 100%)',
              backgroundImage:
                'linear-gradient(180deg, #D8CBB9 0%, #CFC2B0 100%), linear-gradient(90deg, rgba(120,104,88,0.14) 1px, transparent 1px)',
              backgroundSize: '100% 100%, 240px 100%',
            }}
          />
        </div>

        {/* Left & Right Subtle Architectural Room Wall Vignette */}
        <div className="absolute inset-y-0 left-0 w-16 sm:w-28 bg-gradient-to-r from-[#261E16]/12 to-transparent" />
        <div className="absolute inset-y-0 right-0 w-16 sm:w-28 bg-gradient-to-l from-[#261E16]/12 to-transparent" />
      </div>

      {/* SCROLL-DRIVEN ARCHITECTURAL BOUTIQUE POCKET DOORS (Opens When Entering From Hero OR From Footer!) */}
      <div aria-hidden="true" className="hidden md:block absolute inset-0 z-30 pointer-events-none overflow-hidden">
        {/* Left Boutique Pocket Door */}
        <motion.div
          style={{ x: leftDoorX, opacity: doorOpacity }}
          className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-[#0C4A6E] via-[#176491] to-[#2B9FD9] border-r-[6px] border-[#C8A24A] shadow-[16px_0_48px_rgba(12,74,110,0.35)] flex items-center justify-end pr-8"
        >
          <div className="flex items-center gap-5">
            <div className="text-right">
              <div className="font-editorial text-3xl lg:text-4xl font-semibold tracking-[0.2em] text-white uppercase">
                MUABBY'S
              </div>
              <div className="text-[10px] tracking-[0.3em] uppercase text-sky-100 mt-1">
                Entering Showroom
              </div>
            </div>
            {/* Brushed Brass Vertical Door Pull */}
            <div className="w-2.5 h-36 rounded-full bg-gradient-to-b from-[#E5C97B] via-[#C8A24A] to-[#9E7B2F] shadow-lg" />
          </div>
        </motion.div>

        {/* Right Boutique Pocket Door */}
        <motion.div
          style={{ x: rightDoorX, opacity: doorOpacity }}
          className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-[#0C4A6E] via-[#176491] to-[#2B9FD9] border-l-[6px] border-[#C8A24A] shadow-[-16px_0_48px_rgba(12,74,110,0.35)] flex items-center justify-start pl-8"
        >
          <div className="flex items-center gap-5">
            {/* Brushed Brass Vertical Door Pull */}
            <div className="w-2.5 h-36 rounded-full bg-gradient-to-b from-[#E5C97B] via-[#C8A24A] to-[#9E7B2F] shadow-lg" />
            <div className="text-left">
              <div className="font-editorial text-3xl lg:text-4xl font-semibold tracking-[0.2em] text-white uppercase">
                BOUTIQUE
              </div>
              <div className="text-[10px] tracking-[0.3em] uppercase text-[#DDF2FC] mt-1">
                Slippers · Shoes · Half Shoes · Sandals
              </div>
            </div>
          </div>
        </motion.div>

        {/* Ambient Room Depth Shade while doors part */}
        <motion.div
          style={{ opacity: ceilingShadow }}
          className="absolute inset-0 bg-[#092C44]"
        />
      </div>

      {/* INTERIOR SHOWROOM CONTENT (Scales Gently Forward as You Enter the Room) */}
      <motion.div
        style={{ scale: roomScale }}
        className="relative z-10 max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 pt-7 pb-10 sm:pt-16 sm:pb-20 will-change-transform"
      >
        {/* Room Entrance Header Plaque */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 sm:gap-4">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
              Showroom · Pick Right Off the Wall
            </p>
            <MaskedHeading>
              <h2 className="font-editorial text-2xl sm:text-5xl font-medium text-[#0C4A6E] mt-0.5 sm:mt-1 leading-tight">
                The Boutique Shoe Rack
              </h2>
            </MaskedHeading>
            {activeOccasionLabel && (
              <div className="mt-2 inline-flex items-center gap-2 bg-[#EEF8FD] border border-[#0B2E52] text-[#071E36] text-xs font-semibold px-3 py-1">
                <span>Occasion Filter: {activeOccasionLabel}</span>
                <button type="button" onClick={onClearOccasion} className="underline cursor-pointer">
                  Show All
                </button>
              </div>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 max-w-md leading-relaxed">
            Welcome inside Muabby’s showroom — browse our wall shelves and tap any pair to view it up close and order right beside it.
          </p>
        </div>

        <DrawSkyRule className="mt-5 mb-7" accent />

        {/* SPLIT SHOWROOM: LEFT (8 cols, straight wall-mounted rack) + RIGHT (4 cols, Boutique Inspection Pedestal) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-end">
          {/* LEFT COLUMN (8 cols): Straight Built-In Boutique Wall Rack */}
          <div className="lg:col-span-8">
            <div className="lg:hidden mb-2 px-3.5 py-2 bg-[#0C4A6E] text-white text-[11px] font-semibold flex items-center justify-between">
              <span>Swipe rack left / right to browse shelves</span>
              <span className="text-[#DDF2FC]">Tap any frame</span>
            </div>

            <div className="overflow-x-auto lg:overflow-visible no-scrollbar">
              <div
                className="relative w-full min-w-[740px] lg:min-w-0 select-none bg-[#E6DFD6]"
                style={{ aspectRatio: '1672 / 941' }}
              >
                <img
                  src="/brand/boutique-shoe-rack.webp"
                  alt="Muabby's Collection Boutique Display Shelves"
                  draggable={false}
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />
                {/* Soft edge feathering so the rack's plaster wall melts seamlessly into the room wall */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: 'inset 22px 0 26px -14px #E7E1D8, inset -22px 0 26px -14px #E7E1D8, inset 0 18px 22px -12px #ECE6DE',
                  }}
                />

                {/* Real Gallery Overhead Spotlight Cone that tracks the selected/hovered column */}
                <motion.div
                  aria-hidden="true"
                  animate={{ left: `${11 + spotlightCol * 20.5}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                  className="absolute top-0 bottom-[16%] w-[24%] pointer-events-none z-[5]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(255,250,235,0.44) 0%, rgba(255,248,228,0.18) 48%, rgba(255,248,228,0) 100%)',
                    clipPath: 'polygon(28% 0%, 72% 0%, 100% 100%, 0% 100%)',
                  }}
                />

                {SHELF_CONFIG.map((shelf) => {
                  const pool = shelfPools[shelf.id] || [];
                  const page = shelfPages[shelf.id] || 0;
                  const totalPages = Math.max(1, Math.ceil(pool.length / PER_SHELF));
                  const visibleShoes = pool.slice(page * PER_SHELF, page * PER_SHELF + PER_SHELF);

                  return (
                    <React.Fragment key={shelf.id}>
                      <div
                        style={{
                          top: shelf.topPct,
                          bottom: shelf.bottomPct,
                          left: '5.5%',
                          right: '5.5%',
                        }}
                        className="absolute z-10 flex items-end justify-between px-7 sm:px-9"
                      >
                        {totalPages > 1 && (
                          <button
                            type="button"
                            onClick={() => pageShelf(shelf.id, -1)}
                            aria-label={`Previous items on ${shelf.tag}`}
                            className="absolute left-0 bottom-1.5 z-20 w-7 h-7 rounded-full bg-white/95 hover:bg-[#0C4A6E] text-[#0C4A6E] hover:text-white border border-slate-200 shadow-md flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        )}

                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${shelf.id}-p${page}`}
                            initial={{ opacity: 0, x: 14 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -14 }}
                            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                            className="w-full h-full flex items-end justify-around gap-2"
                          >
                            {visibleShoes.map((shoe) => {
                              const isSelected = selectedSlug === shoe.slug;
                              const isHovered = hoveredSlug === shoe.slug;
                              const lifted = isSelected || isHovered;
                              const price =
                                pricingMode === 'wholesale' ? shoe.wholesale_price : shoe.retail_price;

                              return (
                                <button
                                  key={shoe.slug}
                                  ref={(el) => {
                                    if (el) itemRefs.current[shoe.slug] = el;
                                  }}
                                  type="button"
                                  data-cursor="PICK UP"
                                  onMouseEnter={() => setHoveredSlug(shoe.slug)}
                                  onMouseLeave={() => setHoveredSlug(null)}
                                  onClick={() => {
                                    boutiqueAudio.playShelfPickup();
                                    setSelectedSlug(shoe.slug);
                                    setShowOnFoot(false);
                                  }}
                                  className="group relative h-full flex flex-col items-center justify-end cursor-pointer focus:outline-none"
                                >
                                  <div
                                    className={`absolute -top-3.5 z-30 transition-all duration-200 pointer-events-none whitespace-nowrap px-2 py-0.5 text-[10px] font-bold shadow-md border ${
                                      lifted ? 'opacity-100 -translate-y-1' : 'opacity-0 translate-y-1'
                                    } ${
                                      isSelected
                                        ? 'bg-[#FFD400] text-[#0B2E52] border-[#0B2E52]'
                                        : 'bg-white text-[#0C4A6E] border-slate-200'
                                    }`}
                                  >
                                    GHS {price}
                                  </div>

                                  <motion.div
                                    animate={{
                                      y: lifted ? -7 : 0,
                                      scale: lifted ? 1.07 : 1,
                                      opacity: lifted ? 1 : 0.87,
                                    }}
                                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                                    style={{ height: '94%', aspectRatio: '5 / 4' }}
                                    className={`relative bg-white p-[2.5px] border shadow-[0_5px_12px_rgba(15,23,42,0.2)] overflow-hidden transition-colors shrink-0 ${
                                      isSelected
                                        ? 'border-[#FFD400] ring-2 ring-[#FFD400]/80 shadow-[0_10px_22px_rgba(12,74,110,0.24)]'
                                        : isHovered
                                        ? 'border-[#2B9FD9]'
                                        : 'border-white'
                                    }`}
                                  >
                                    <img
                                      src={shoe.image_url}
                                      alt={shoe.name}
                                      draggable={false}
                                      className="w-full h-full object-cover bg-[#F7FAFC]"
                                    />
                                  </motion.div>

                                  <motion.div
                                    animate={{
                                      scaleX: lifted ? 0.84 : 1,
                                      opacity: lifted ? 0.2 : 0.45,
                                    }}
                                    transition={{ duration: 0.22 }}
                                    className="w-[78%] h-[4px] -mt-[1px] rounded-full bg-slate-900 blur-[2px] pointer-events-none"
                                  />
                                </button>
                              );
                            })}
                          </motion.div>
                        </AnimatePresence>

                        {totalPages > 1 && (
                          <button
                            type="button"
                            onClick={() => pageShelf(shelf.id, 1)}
                            aria-label={`Next items on ${shelf.tag}`}
                            className="absolute right-0 bottom-1.5 z-20 w-7 h-7 rounded-full bg-white/95 hover:bg-[#0C4A6E] text-[#0C4A6E] hover:text-white border border-slate-200 shadow-md flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div
                        style={{ top: shelf.labelTopPct, left: '6.6%' }}
                        className="absolute z-20 pointer-events-none flex items-center gap-1.5"
                      >
                        <span className="bg-[#0C4A6E]/92 text-white text-[9px] font-bold tracking-[0.14em] px-2 py-[2px] shadow-xs leading-tight">
                          {shelf.tag}
                        </span>
                        {totalPages > 1 && (
                          <span className="bg-white/95 text-[#0C4A6E] text-[9px] font-bold px-1.5 py-[2px] border border-slate-200/80 leading-tight">
                            {page + 1}/{totalPages}
                          </span>
                        )}
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (4 cols): Physical Boutique Showroom Display Plinth */}
          <div className="lg:col-span-4 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProduct.slug}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.26, ease: EDITORIAL_EASE }}
                className="relative bg-white border border-[#CFC4B6] shadow-[0_24px_48px_rgba(38,28,18,0.16)] overflow-hidden"
              >
                {/* Brushed-Brass Top Plinth Cap (matches brass rack uprights!) */}
                <div className="h-[4px] w-full bg-gradient-to-r from-[#A88332] via-[#E5C97B] to-[#C8A24A]" />

                <div className="p-3.5 sm:p-5 flex flex-col gap-2.5 sm:gap-3.5">
                  {/* Live Stock, Color & Save-to-Rack Bar */}
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.14em]">
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        activeProduct.is_preorder
                          ? 'text-[#0B2E52] bg-[#FFD400] px-2 py-0.5'
                          : activeProduct.in_stock
                          ? 'text-emerald-700'
                          : 'text-slate-500'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          activeProduct.is_preorder
                            ? 'bg-[#0B2E52]'
                            : activeProduct.in_stock
                            ? 'bg-emerald-500'
                            : 'bg-slate-400'
                        }`}
                      />
                      <span>
                        {activeProduct.is_preorder
                          ? `Pre-Order · ${activeProduct.preorder_eta || 'Ready in 5–7 days'}`
                          : activeProduct.in_stock
                          ? 'In Stock · Fast Delivery'
                          : 'Out of Stock'}
                      </span>
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400">{activeProduct.color}</span>
                      <button
                        type="button"
                        onClick={() => shareProductToWhatsAppChat(activeProduct, settings)}
                        aria-label="Share this pair on WhatsApp"
                        title="Share on WhatsApp"
                        className="p-1 rounded-full border border-slate-200 hover:border-emerald-500 bg-white transition-colors cursor-pointer"
                      >
                        <WhatsAppLogo className="w-3.5 h-3.5" />
                      </button>
                      {onToggleSave && (
                        <button
                          type="button"
                          onClick={() => onToggleSave(activeProduct)}
                          aria-label={isSaved ? 'Remove from My Rack' : 'Save to My Rack'}
                          title={isSaved ? 'Saved in My Rack' : 'Save to My Rack'}
                          className={`p-1 rounded-full border transition-colors cursor-pointer ${
                            isSaved
                              ? 'border-[#EF232A] bg-[#FEF2F2] text-[#EF232A]'
                              : 'border-slate-200 text-slate-400 hover:border-[#EF232A] hover:text-[#EF232A]'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Photo Inspection Stage with Architectural Wipe + 2.2x Magnifier Loupe */}
                  <div
                    ref={benchImgRef}
                    data-cursor="ZOOM 2.2×"
                    onMouseMove={handleLoupeMove}
                    onMouseLeave={() => setLoupe((l) => ({ ...l, active: false }))}
                    className="relative aspect-[16/10] sm:aspect-[4/3] bg-[#F7FAFC] border border-slate-200 overflow-hidden flex items-center justify-center"
                  >
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={benchImg}
                        src={benchImg}
                        alt={activeProduct.name}
                        initial={{ opacity: 0, clipPath: 'inset(0 0 0 18%)' }}
                        animate={{ opacity: 1, clipPath: 'inset(0 0 0 0%)' }}
                        exit={{ opacity: 0, clipPath: 'inset(0 18% 0 0)' }}
                        transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                        className="w-full h-full object-cover"
                      />
                    </AnimatePresence>

                    <span className="hidden md:inline-flex items-center gap-1 absolute top-2 left-2 bg-white/95 border border-slate-200 text-slate-700 text-[10px] font-semibold px-2 py-0.5 pointer-events-none">
                      <ZoomIn className="w-3 h-3 text-[#2B9FD9]" />
                      Hover to Zoom
                    </span>

                    {activeProduct.onfoot_image_url && (
                      <button
                        type="button"
                        onClick={() => setShowOnFoot((v) => !v)}
                        className="absolute bottom-2 right-2 px-2.5 py-1 bg-white/95 border border-[#2B9FD9] text-[#0C4A6E] text-[10px] font-bold uppercase tracking-wider cursor-pointer shadow-xs"
                      >
                        {showOnFoot ? 'Frame View' : 'See On-Foot'}
                      </button>
                    )}

                    {loupe.active && (
                      <div
                        aria-hidden="true"
                        style={{
                          left: loupe.px - 60,
                          top: loupe.py - 60,
                          backgroundImage: `url(${benchImg})`,
                          backgroundSize: '220% 220%',
                          backgroundPosition: `${loupe.x}% ${loupe.y}%`,
                        }}
                        className="hidden md:block absolute w-[120px] h-[120px] rounded-full border-2 border-[#FFD400] ring-4 ring-white/85 shadow-2xl pointer-events-none z-20 bg-white bg-no-repeat"
                      />
                    )}
                  </div>

                  {/* Title & Material */}
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#2B9FD9] block truncate">
                      {activeProduct.category} · {activeProduct.material}
                    </span>
                    <h3 className="font-editorial text-2xl font-semibold text-slate-950 mt-0.5 leading-tight">
                      {activeProduct.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed line-clamp-2">
                      {activeProduct.description}
                    </p>
                  </div>

                  {/* Built-In Retail <-> Wholesale Switcher Directly on Plinth */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#EEF8FD] border border-sky-100">
                    <button
                      type="button"
                      onClick={() => onChangePricingMode?.('retail')}
                      className={`py-2 px-2 text-left transition-all cursor-pointer ${
                        pricingMode === 'retail'
                          ? 'bg-white border border-[#2B9FD9] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <div className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Single Pair</div>
                      <div className="text-base font-bold text-[#0C4A6E] leading-tight">GHS {activeProduct.retail_price}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangePricingMode?.('wholesale')}
                      className={`py-2 px-2 text-left transition-all cursor-pointer ${
                        pricingMode === 'wholesale'
                          ? 'bg-[#FEF2F2] border border-[#EF232A] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[#EF232A]">
                        Wholesale ({activeProduct.wholesale_moq}+)
                      </div>
                      <div className="text-base font-bold text-[#D1171E] leading-tight">
                        GHS {activeProduct.wholesale_price}<span className="text-[10px] font-normal">/pair</span>
                      </div>
                    </button>
                  </div>

                  {/* EU Size Selector + Size Guide */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold text-slate-700">Select Shoe Size</span>
                      {onOpenSizeGuide && (
                        <button
                          type="button"
                          onClick={onOpenSizeGuide}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2B9FD9] hover:text-[#0C4A6E] underline cursor-pointer"
                        >
                          <Ruler className="w-3.5 h-3.5" />
                          <span>Size Guide</span>
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {(activeProduct.sizes || ['40', '41', '42', '43', '44', '45']).map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          className={`flex-1 min-w-[38px] px-1.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                            String(selectedSize) === String(sz)
                              ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                              : 'border-slate-200 text-slate-600 hover:border-slate-400'
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Take Off Rack + Details + 1-Tap WhatsApp Quick-Ask */}
                  <div className="grid grid-cols-12 gap-1.5 pt-0.5">
                    <button
                      type="button"
                      disabled={!activeProduct.in_stock && !activeProduct.is_preorder}
                      onClick={() => {
                        const sourceEl = itemRefs.current[activeProduct.slug] || benchImgRef.current;
                        const rect = sourceEl?.getBoundingClientRect();
                        onAddToBag(activeProduct, pricingMode, selectedSize, null, rect);
                      }}
                      className={`col-span-7 py-3 text-xs font-semibold uppercase tracking-[0.11em] inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] disabled:opacity-40 cursor-pointer ${
                        activeProduct.is_preorder
                          ? 'bg-[#0B2E52] hover:bg-[#071E36] text-[#FFD400]'
                          : pricingMode === 'wholesale'
                          ? 'bg-[#EF232A] hover:bg-[#D1171E] text-white'
                          : 'bg-[#2B9FD9] hover:bg-[#1B86BC] text-white'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>
                        {activeProduct.is_preorder
                          ? pricingMode === 'wholesale'
                            ? `Pre-Order ${activeProduct.wholesale_moq}`
                            : `Pre-Order · ${selectedSize}`
                          : pricingMode === 'wholesale'
                          ? `Pack ${activeProduct.wholesale_moq}`
                          : `Take · ${selectedSize}`}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickView(activeProduct)}
                      className="col-span-3 py-3 border border-slate-300 hover:border-[#0C4A6E] text-slate-800 text-[11px] font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Info</span>
                    </button>
                    <a
                      href={buildQuickProductWhatsAppUrl(settings, activeProduct, pricingMode, selectedSize)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Ask or Order this pair on WhatsApp"
                      aria-label="Order this pair on WhatsApp"
                      className="col-span-2 py-3 border border-emerald-600/40 bg-emerald-50 hover:bg-emerald-100 inline-flex items-center justify-center transition-colors"
                    >
                      <WhatsAppLogo className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                {/* Pale-Oak Plinth Base Trim (matches the oak ledges on the Shoe Rack!) */}
                <div className="h-2.5 w-full bg-gradient-to-r from-[#D5B17E] via-[#E2C294] to-[#C9A26B] border-t border-[#C49E68]" />
              </motion.div>
            </AnimatePresence>

            {/* Grounded Travertine Floor Contact Shadow beneath Display Plinth */}
            <div
              aria-hidden="true"
              className="mx-auto w-[92%] h-3 -mt-1 rounded-full bg-[#2A2118]/25 blur-[6px] pointer-events-none"
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
