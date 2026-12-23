import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Volume2,
  VolumeX,
  ShoppingBag,
  Heart,
} from 'lucide-react';
import { boutiqueAudio } from '../lib/boutiqueAudio';

const SLIDE_DURATION_MS = 6500;
const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export default function HeroCarousel({
  slides,
  products,
  pricingMode,
  onSelectCategory,
  onOpenWholesale,
  onQuickViewProduct,
  onAddToBag,
  savedSlugs = [],
  onToggleSave,
}) {
  const activeSlides = slides && slides.length > 0 ? slides : [];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [heroSize, setHeroSize] = useState(42);
  const videoRef = useRef(null);
  const heroSectionRef = useRef(null);
  const featuredImgRef = useRef(null);
  const touchStartX = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.2]);

  const safeIndex = activeSlides.length > 0 ? index % activeSlides.length : 0;
  const current = activeSlides[safeIndex];

  useEffect(() => {
    if (paused || activeSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(timer);
  }, [paused, activeSlides.length, safeIndex]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
      if (paused) videoRef.current.pause();
      else videoRef.current.play().catch(() => {});
    }
  }, [paused, muted, safeIndex]);

  if (!current) return null;

  const featuredProduct =
    products.find((p) => p.slug === current.featured_product_slug) ||
    products[0] ||
    null;

  const isFeaturedSaved = featuredProduct ? savedSlugs.includes(featuredProduct.slug) : false;

  const goTo = (nextIdx) => {
    setIndex((nextIdx + activeSlides.length) % activeSlides.length);
  };

  const handlePrimaryCta = () => {
    onSelectCategory(current.cta_category || 'All');
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleTouchStart = (e) => {
    setPaused(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    const startX = touchStartX.current;
    const endX = e.changedTouches?.[0]?.clientX ?? null;
    if (startX !== null && endX !== null && activeSlides.length > 1) {
      const dx = endX - startX;
      if (dx < -40) goTo(safeIndex + 1);
      else if (dx > 40) goTo(safeIndex - 1);
    }
    touchStartX.current = null;
    setTimeout(() => setPaused(false), 2600);
  };

  return (
    <section
      id="top"
      ref={heroSectionRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden border-b border-slate-200 bg-[#0C4A6E]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Full-Bleed Cinematic Stage (Compact Horizontal Desktop-Style Composition on Mobile!) */}
      <div className="relative min-h-[300px] sm:min-h-[640px] lg:min-h-[84svh] max-h-[860px] w-full flex flex-col justify-between">
        {/* Background Media Layer (Video OR Editorial Full-Bleed Image) with Scroll Parallax */}
        <motion.div style={{ y: bgY }} className="absolute inset-0 z-0 will-change-transform">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || current.sort_order}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: EDITORIAL_EASE }}
              className="absolute inset-0"
            >
              {current.media_type === 'video' ? (
                <video
                  ref={videoRef}
                  src={current.media_url}
                  poster={current.poster_url || undefined}
                  autoPlay
                  muted={muted}
                  loop
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <motion.img
                  src={current.media_url}
                  alt={current.headline}
                  initial={{ scale: 1.07 }}
                  animate={{ scale: 1.0 }}
                  transition={{ duration: 6.5, ease: 'easeOut' }}
                  className="w-full h-full object-cover object-center"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-r from-[#092C44]/85 via-[#0C4A6E]/55 to-[#0C4A6E]/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#092C44]/80 via-transparent to-[#092C44]/25" />
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Top Bar inside Hero: Slide Controls + Media Playback */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 pt-4 sm:pt-6 flex items-center justify-between gap-2 sm:gap-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={`eyebrow-${current.id || current.sort_order}`}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-white/95 text-[#0C4A6E] px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.14em] border border-white/40"
            >
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#FFD400]" />
              <span className="truncate max-w-[200px] sm:max-w-none">{current.eyebrow}</span>
            </motion.div>
          </AnimatePresence>

          {current.media_type === 'video' && (
            <button
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Unmute video' : 'Mute video'}
              className="p-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-xs transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Center-Bottom Editorial Story + Floating Featured Shoe Card (Side-by-Side on Mobile & Desktop!) */}
        <motion.div
          style={{ opacity: contentOpacity }}
          className="relative z-10 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-12 grid grid-cols-12 gap-2.5 sm:gap-8 items-end"
        >
          {/* Masked Vertical-Rise Editorial Headline & Staggered Dual CTAs */}
          <div className="col-span-7 text-white">
            <AnimatePresence mode="wait">
              <motion.div key={`copy-${current.id || current.sort_order}`}>
                <div className="overflow-hidden">
                  <motion.h1
                    initial={{ y: '105%', opacity: 0.2 }}
                    animate={{ y: '0%', opacity: 1 }}
                    exit={{ y: '-85%', opacity: 0 }}
                    transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
                    className="font-editorial text-[22px] sm:text-5xl lg:text-6xl font-medium leading-[1.06] tracking-tight text-white"
                  >
                    {current.headline}
                  </motion.h1>
                </div>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.5, delay: 0.12, ease: EDITORIAL_EASE }}
                  className="mt-1.5 sm:mt-4 text-[11px] sm:text-base text-sky-50/90 max-w-xl leading-snug sm:leading-relaxed line-clamp-2 sm:line-clamp-none"
                >
                  {current.subheadline}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.45, delay: 0.2, ease: EDITORIAL_EASE }}
                  className="mt-3 sm:mt-7 flex flex-wrap items-center gap-1.5 sm:gap-3"
                >
                  <button
                    onClick={handlePrimaryCta}
                    className="inline-flex items-center justify-center gap-1 sm:gap-2 bg-[#EF232A] hover:bg-[#D1171E] text-white text-[10px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] px-2.5 sm:px-6 py-2 sm:py-3.5 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span className="truncate">{current.cta_label || 'Shop Now'}</span>
                    <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 shrink-0" />
                  </button>
                  <button
                    onClick={onOpenWholesale}
                    className="inline-flex items-center justify-center gap-1 sm:gap-2 bg-white/95 hover:bg-white text-[#0C4A6E] text-[10px] sm:text-xs font-semibold uppercase tracking-[0.1em] sm:tracking-[0.12em] px-2.5 sm:px-6 py-2 sm:py-3.5 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    <span className="truncate">Wholesale (6+)</span>
                  </button>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Floating Pure-White "Featured Pair in Frame" Card (Compact Side-by-Side Card on Mobile!) */}
          {featuredProduct && (
            <div className="col-span-5 flex justify-end">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`card-${featuredProduct.slug}`}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.14 }}
                  className="bg-white border border-slate-200 p-2 sm:p-4 w-full sm:max-w-[360px] shadow-2xl hover:border-[#2B9FD9] transition-colors"
                >
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-2 sm:gap-3">
                    <button
                      type="button"
                      ref={featuredImgRef}
                      data-cursor="INSPECT"
                      onClick={() => onQuickViewProduct(featuredProduct)}
                      className="w-full aspect-[4/3] sm:w-24 sm:h-24 sm:aspect-square bg-[#F7FAFC] border border-slate-100 shrink-0 overflow-hidden cursor-pointer group"
                    >
                      <img
                        src={featuredProduct.image_url}
                        alt={featuredProduct.name}
                        className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#2B9FD9] truncate">
                          Featured Pair
                        </span>
                        {onToggleSave && (
                          <button
                            type="button"
                            onClick={() => onToggleSave(featuredProduct)}
                            aria-label={isFeaturedSaved ? 'Remove from saved rack' : 'Save pair'}
                            className={`p-0.5 sm:p-1 rounded-full transition-colors cursor-pointer shrink-0 ${
                              isFeaturedSaved
                                ? 'text-[#EF232A] bg-[#FEF2F2]'
                                : 'text-slate-400 hover:text-[#EF232A]'
                            }`}
                          >
                            <Heart className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isFeaturedSaved ? 'fill-current' : ''}`} />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickViewProduct(featuredProduct)}
                        className="text-left text-[11px] sm:text-[13px] font-semibold text-slate-900 hover:text-[#2B9FD9] leading-tight sm:leading-snug mt-0.5 line-clamp-1 sm:line-clamp-2 cursor-pointer transition-colors"
                      >
                        {featuredProduct.name}
                      </button>

                      <div className="mt-1 flex items-center justify-between gap-1.5">
                        <div className="flex items-baseline gap-1.5 min-w-0">
                          <span className="text-[11px] sm:text-sm font-bold text-[#0C4A6E] whitespace-nowrap">
                            GHS {pricingMode === 'wholesale' ? featuredProduct.wholesale_price : featuredProduct.retail_price}
                          </span>
                          <span className="hidden sm:inline text-[11px] text-slate-500">
                            {pricingMode === 'wholesale'
                              ? `/ pair (${featuredProduct.wholesale_moq}+)`
                              : `Bulk: GHS ${featuredProduct.wholesale_price}`}
                          </span>
                        </div>
                        {/* Mobile inline 1-tap Pack chip */}
                        <button
                          type="button"
                          disabled={!featuredProduct.in_stock}
                          onClick={() => {
                            const rect = featuredImgRef.current?.getBoundingClientRect() || null;
                            onAddToBag?.(featuredProduct, pricingMode, heroSize, null, rect);
                          }}
                          className="sm:hidden px-1.5 py-0.5 bg-[#EF232A] text-white text-[9px] font-bold uppercase tracking-wider inline-flex items-center gap-0.5 shrink-0"
                        >
                          <ShoppingBag className="w-2.5 h-2.5" />
                          <span>Pack</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Desktop/Tablet EU Size Selector + 1-Tap Pack Straight Into 3D Shoebox */}
                  <div className="hidden sm:block mt-3 pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Quick Size
                      </span>
                      <div className="flex items-center gap-1">
                        {(featuredProduct.sizes || [40, 41, 42, 43, 44, 45]).slice(0, 6).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => {
                              boutiqueAudio.playShelfPickup();
                              setHeroSize(sz);
                            }}
                            className={`w-7 py-0.5 text-[11px] font-semibold border transition-colors cursor-pointer ${
                              heroSize === sz
                                ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                                : 'border-slate-200 text-slate-500 hover:border-slate-400'
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-12 gap-1.5">
                      <button
                        type="button"
                        disabled={!featuredProduct.in_stock}
                        onClick={() => {
                          const rect = featuredImgRef.current?.getBoundingClientRect() || null;
                          onAddToBag?.(featuredProduct, pricingMode, heroSize, null, rect);
                        }}
                        className={`col-span-8 py-2 text-white text-[11px] font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] disabled:opacity-40 cursor-pointer ${
                          pricingMode === 'wholesale'
                            ? 'bg-[#EF232A] hover:bg-[#D1171E]'
                            : 'bg-[#2B9FD9] hover:bg-[#1B86BC]'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          {pricingMode === 'wholesale'
                            ? `Pack ${featuredProduct.wholesale_moq} Pairs`
                            : `Pack EU ${heroSize}`}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onQuickViewProduct(featuredProduct)}
                        className="col-span-4 py-2 border border-slate-200 hover:border-[#0C4A6E] text-[#0C4A6E] text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                      >
                        <span>Inspect</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        {/* Clean Subtle Auto-Advance Hairline (No Manual Slide-Selector Options) */}
        <div className="relative z-10 h-[3px] w-full bg-white/15 overflow-hidden">
          <motion.div
            key={`prog-${safeIndex}-${paused}`}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: paused ? 0.35 : 1 }}
            transition={{ duration: paused ? 0.2 : SLIDE_DURATION_MS / 1000, ease: 'linear' }}
            style={{ transformOrigin: 'left center' }}
            className="h-full bg-[#FFD400]"
          />
        </div>
      </div>
    </section>
  );
}
