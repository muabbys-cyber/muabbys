import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ShoppingBag, Eye, ZoomIn } from 'lucide-react';
import { MaskedHeading, DrawSkyRule, EDITORIAL_EASE } from './EditorialReveal';

const RUNWAY_FILTERS = [
  { id: 'All', label: 'All Flagships' },
  { id: 'Slippers', label: 'Slippers' },
  { id: 'Shoes', label: 'Loafers & Shoes' },
  { id: 'Half Shoes', label: 'Half Shoes' },
  { id: 'Sandals', label: 'Sandals & Ahenema' },
];

/**
 * Interactive 3D Perspective Footwear Runway on Crisp Sky-Porcelain Gallery Stage
 * - Smooth rAF drag-scrubbing with physical spring inertia
 * - 2.2x Leather & Stitching Craft Magnifier Loupe on active spotlight shoe
 * - Launches directly into Flying Shoebox Drop animation on Add to Bag
 */
export default function FootwearVault3D({
  products = [],
  pricingMode = 'retail',
  onAddToBag,
  onQuickView,
}) {
  const [filter, setFilter] = useState('All');
  const [selectedSize, setSelectedSize] = useState(42);
  const [showOnFoot, setShowOnFoot] = useState(false);

  const flagshipPool = useMemo(() => {
    const featured = products.filter((p) => p.featured || p.badge === 'Studio Cutout');
    return featured.length >= 6 ? featured.slice(0, 14) : products.slice(0, 14);
  }, [products]);

  const items = useMemo(() => {
    if (filter === 'All') return flagshipPool;
    const byCat = products.filter((p) => p.category === filter);
    return byCat.slice(0, 12);
  }, [flagshipPool, products, filter]);

  const [targetIdx, setTargetIdx] = useState(0);
  const [renderPos, setRenderPos] = useState(0);
  const [loupe, setLoupe] = useState({ active: false, x: 50, y: 50, px: 0, py: 0 });

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startTarget: 0, axis: null });
  const centerStageRef = useRef(null);

  useEffect(() => {
    targetRef.current = 0;
    currentRef.current = 0;
    setTargetIdx(0);
    setRenderPos(0);
    setShowOnFoot(false);
  }, [filter]);

  useEffect(() => {
    setShowOnFoot(false);
  }, [targetIdx]);

  useEffect(() => {
    let rafId = 0;
    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      currentRef.current += diff * 0.13;
      setRenderPos(currentRef.current);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  if (!items.length) return null;

  const clampedIdx = Math.max(0, Math.min(items.length - 1, targetIdx));
  const activeItem = items[clampedIdx] || items[0];

  const step = (delta) => {
    const next = Math.max(0, Math.min(items.length - 1, Math.round(targetRef.current) + delta));
    targetRef.current = next;
    setTargetIdx(next);
  };

  const onPointerDown = (e) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startTarget: targetRef.current,
      axis: null,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (!dragRef.current.axis && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      dragRef.current.axis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
    }
    if (dragRef.current.axis !== 'x') return;
    const next = Math.max(0, Math.min(items.length - 1, dragRef.current.startTarget - dx / 220));
    targetRef.current = next;
    setTargetIdx(Math.round(next));
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const snapped = Math.max(0, Math.min(items.length - 1, Math.round(targetRef.current)));
    targetRef.current = snapped;
    setTargetIdx(snapped);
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

  const activeImage =
    showOnFoot && activeItem.onfoot_image_url ? activeItem.onfoot_image_url : activeItem.image_url;
  const activePrice = pricingMode === 'wholesale' ? activeItem.wholesale_price : activeItem.retail_price;

  return (
    <section
      id="runway"
      className="relative py-14 sm:py-20 bg-gradient-to-b from-[#EEF8FD] via-[#F7FBFE] to-white border-b border-slate-200 overflow-hidden"
    >
      {/* Subtle architectural editorial grid lines */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none opacity-45"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(43,159,217,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(43,159,217,0.08) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#0B2E52]">
              Interactive 3D Showroom · Drag &amp; Inspect
            </p>
            <MaskedHeading>
              <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-[#0C4A6E] mt-1 leading-tight">
                The Footwear Runway
              </h2>
            </MaskedHeading>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {RUNWAY_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3.5 py-2 text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer ${
                  filter === f.id
                    ? 'bg-[#0C4A6E] text-white border-[#0C4A6E]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#2B9FD9] hover:text-[#0C4A6E]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <DrawSkyRule className="mt-5" accent />

        {/* 3D Perspective Stage */}
        <div
          data-cursor="DRAG"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={onPointerUp}
          className="relative mt-6 h-[340px] sm:h-[420px] flex items-center justify-center select-none touch-pan-y"
          style={{ perspective: '1200px' }}
        >
          {/* Left / Right Nav Arrows */}
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={clampedIdx === 0}
            aria-label="Previous pair"
            className="absolute left-1 sm:left-4 z-30 w-10 h-10 sm:w-11 sm:h-11 bg-white border border-slate-200 hover:border-[#2B9FD9] text-[#0C4A6E] flex items-center justify-center shadow-sm disabled:opacity-30 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={clampedIdx >= items.length - 1}
            aria-label="Next pair"
            className="absolute right-1 sm:right-4 z-30 w-10 h-10 sm:w-11 sm:h-11 bg-white border border-slate-200 hover:border-[#2B9FD9] text-[#0C4A6E] flex items-center justify-center shadow-sm disabled:opacity-30 transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* 3D Shoes Carousel Cards */}
          {items.map((item, idx) => {
            const offset = idx - renderPos;
            const absOffset = Math.abs(offset);
            if (absOffset > 2.6) return null;

            const isCenter = absOffset < 0.35;
            const translateX = offset * 255;
            const translateZ = -absOffset * 150;
            const rotateY = Math.max(-34, Math.min(34, -offset * 22));
            const scale = Math.max(0.68, 1 - absOffset * 0.16);
            const opacity = Math.max(0.18, 1 - absOffset * 0.38);
            const zIndex = Math.round(20 - absOffset * 5);

            return (
              <div
                key={item.id || item.slug}
                onClick={() => {
                  if (!isCenter) {
                    targetRef.current = idx;
                    setTargetIdx(idx);
                  }
                }}
                style={{
                  transform: `translate3d(${translateX}px, ${absOffset * 10}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                }}
                className="absolute w-[250px] sm:w-[320px] flex flex-col items-center transition-shadow"
              >
                <div
                  ref={isCenter ? centerStageRef : undefined}
                  data-cursor={isCenter ? 'ZOOM 2.2×' : 'VIEW'}
                  onMouseMove={isCenter ? handleLoupeMove : undefined}
                  onMouseLeave={isCenter ? () => setLoupe((l) => ({ ...l, active: false })) : undefined}
                  className={`relative w-[240px] h-[240px] sm:w-[310px] sm:h-[310px] bg-white border overflow-hidden flex items-center justify-center ${
                    isCenter
                      ? 'border-[#2B9FD9] shadow-[0_24px_54px_rgba(12,74,110,0.16)]'
                      : 'border-slate-200/90 shadow-md cursor-pointer'
                  }`}
                >
                  <img
                    src={isCenter ? activeImage : item.image_url}
                    alt={item.name}
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />

                  {/* Top Craft Badge */}
                  {isCenter && (
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                      <span className="bg-white/95 border border-slate-200 text-[#0C4A6E] text-[10px] font-bold uppercase tracking-wider px-2 py-0.5">
                        {item.category}
                      </span>
                      <span className="hidden sm:inline-flex items-center gap-1 bg-white/95 border border-slate-200 text-slate-600 text-[10px] font-semibold px-2 py-0.5">
                        <ZoomIn className="w-3 h-3 text-[#2B9FD9]" />
                        Hover to Inspect
                      </span>
                    </div>
                  )}

                  {/* 2.2x Real-Time Leather & Craft Magnifier Loupe (Desktop Center Shoe) */}
                  {isCenter && loupe.active && (
                    <div
                      aria-hidden="true"
                      style={{
                        left: loupe.px - 68,
                        top: loupe.py - 68,
                        backgroundImage: `url(${activeImage})`,
                        backgroundSize: '220% 220%',
                        backgroundPosition: `${loupe.x}% ${loupe.y}%`,
                      }}
                      className="hidden md:block absolute w-[136px] h-[136px] rounded-full border-2 border-[#0B2E52] ring-4 ring-white/80 shadow-2xl pointer-events-none z-20 bg-white bg-no-repeat"
                    />
                  )}
                </div>

                {/* Soft Studio Floor Shadow */}
                <div
                  className={`mt-3 h-3 rounded-full blur-md transition-all ${
                    isCenter ? 'w-48 bg-[#0C4A6E]/20' : 'w-32 bg-slate-900/10'
                  }`}
                />
              </div>
            );
          })}
        </div>

        {/* Active Spotlight Details + Quick Controls */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.slug}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
            className="mt-3 max-w-3xl mx-auto bg-white border border-slate-200 p-4 sm:p-6 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B9FD9]">
                    {activeItem.material} · {activeItem.color}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {clampedIdx + 1} / {items.length}
                  </span>
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-slate-950 mt-0.5 leading-tight">
                  {activeItem.name}
                </h3>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-3">
                  <span className="text-xl font-bold text-[#0C4A6E]">GHS {activePrice}</span>
                  {pricingMode === 'wholesale' ? (
                    <span className="text-xs font-semibold text-[#0B2E52]">
                      Wholesale rate per pair (min {activeItem.wholesale_moq} pairs)
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Wholesale ({activeItem.wholesale_moq}+):{' '}
                      <strong className="text-[#0B2E52]">GHS {activeItem.wholesale_price}/pair</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:items-end">
                {/* Size Picker */}
                <div className="flex items-center gap-1">
                  {(activeItem.sizes || [40, 41, 42, 43, 44, 45]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`w-8 h-8 text-xs font-semibold border transition-colors cursor-pointer ${
                        selectedSize === sz
                          ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                          : 'border-slate-200 text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activeItem.onfoot_image_url && (
                    <button
                      type="button"
                      onClick={() => setShowOnFoot((v) => !v)}
                      className="px-3 py-2.5 border border-[#2B9FD9] text-[#0C4A6E] bg-[#EEF8FD] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                    >
                      {showOnFoot ? 'Show Studio' : 'See On-Foot'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onQuickView(activeItem)}
                    className="px-3.5 py-2.5 border border-slate-300 hover:border-[#0C4A6E] text-slate-800 text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Details</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const rect = centerStageRef.current?.getBoundingClientRect();
                      onAddToBag(activeItem, pricingMode, selectedSize, null, rect);
                    }}
                    className={`px-5 py-2.5 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-all active:scale-[0.97] cursor-pointer ${
                      pricingMode === 'wholesale'
                        ? 'bg-[#0B2E52] hover:bg-[#071E36]'
                        : 'bg-[#2B9FD9] hover:bg-[#1B86BC]'
                    }`}
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {pricingMode === 'wholesale'
                        ? `Pack ${activeItem.wholesale_moq} Pairs`
                        : `Pack in Shoebox`}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Scrubber Dots */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
              <span>Drag stage left or right · Hover center pair for 2.2× craft loupe</span>
              <div className="flex items-center gap-1.5">
                {items.map((it, idx) => (
                  <button
                    key={it.slug}
                    onClick={() => {
                      targetRef.current = idx;
                      setTargetIdx(idx);
                    }}
                    aria-label={`Select ${it.name}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === clampedIdx ? 'w-6 bg-[#0B2E52]' : 'w-1.5 bg-slate-300 hover:bg-[#2B9FD9]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
