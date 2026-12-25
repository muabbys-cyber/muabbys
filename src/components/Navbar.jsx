import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, PackageSearch, Volume2, VolumeX, Ruler, Heart, ChevronRight, Boxes, Search } from 'lucide-react';
import { boutiqueAudio } from '../lib/boutiqueAudio';
import { getStoreCategories } from '../lib/supabase';

export default function Navbar({
  settings,
  currentPath = '/',
  onNavigate,
  activeCategory,
  onSelectCategory,
  pricingMode,
  onChangePricingMode,
  bagCount,
  savedCount = 0,
  onOpenBag,
  onOpenSaved,
  onOpenTracker,
  onOpenSizeGuide,
  onOpenSearch,
  onMobileDrawerChange,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [audioMuted, setAudioMuted] = useState(() => boutiqueAudio.isMuted());
  const navCategories = getStoreCategories(settings);

  useEffect(() => {
    onMobileDrawerChange?.(mobileOpen);
    if (typeof document === 'undefined') return undefined;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    if (mobileOpen) {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [mobileOpen, onMobileDrawerChange]);

  const toggleAudio = () => {
    const next = !audioMuted;
    setAudioMuted(next);
    boutiqueAudio.setMuted(next);
    if (!next) boutiqueAudio.playShelfPickup();
  };
  const tickerItems = settings?.announcement_items?.length
    ? settings.announcement_items
    : [
        'WHOLESALE & RETAIL FOOTWEAR · NATIONWIDE DELIVERY',
        'SLIPPERS · SHOES · HALF SHOES · ROYAL SANDALS',
        'WHOLESALE PACKS FROM 6 PAIRS · SIZES 40–46',
      ];

  const handleCatClick = (cat) => {
    onSelectCategory(cat);
    setMobileOpen(false);
    if (currentPath !== '/') {
      onNavigate?.('/', 'collection');
      return;
    }
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const goPage = (path, hashId = null) => {
    setMobileOpen(false);
    onNavigate?.(path, hashId);
  };

  return (
    <>
    <header className="sticky top-0 z-40 w-full max-w-full bg-white/95 backdrop-blur border-b border-slate-200">
      {/* Light-blue editorial announcement ticker */}
      <div className="w-full max-w-full overflow-hidden bg-[#2B9FD9] text-white text-[10px] sm:text-[11px] font-medium tracking-[0.14em] py-1 sm:py-2 ticker-wrap">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((line, i) => (
            <span key={i} className="uppercase whitespace-nowrap">
              {line}
            </span>
          ))}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-[74px] flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Crest */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory('All');
            goPage('/');
          }}
          className="flex items-center gap-2 sm:gap-3 shrink-0 group"
        >
          <img
            src="/brand/muabbys-crest.webp"
            alt="Muabby's Collection"
            className="w-9 h-9 sm:w-12 sm:h-12 object-contain transition-transform duration-300 group-hover:scale-105"
          />
          <div>
            <div className="font-editorial text-base sm:text-xl font-bold tracking-[0.1em] uppercase text-[#0C4A6E] leading-none">
              MUABBY'S
            </div>
            <div className="text-[9px] sm:text-[10px] tracking-[0.26em] uppercase text-[#2B9FD9] font-semibold mt-0.5">
              COLLECTION
            </div>
          </div>
        </a>

        {/* Desktop Category & Corporate Links */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
          <button
            onClick={() => handleCatClick('All')}
            className={`pb-1 transition-colors border-b-2 cursor-pointer ${
              currentPath === '/' && activeCategory === 'All'
                ? 'text-[#0C4A6E] border-[#FFD400]'
                : 'border-transparent hover:text-[#0C4A6E]'
            }`}
          >
            Shop
          </button>
          {navCategories.slice(0, 6).map((cat) => (
            <button
              key={cat}
              onClick={() => handleCatClick(cat)}
              className={`pb-1 transition-colors border-b-2 cursor-pointer ${
                currentPath === '/' && activeCategory === cat
                  ? 'text-[#0C4A6E] border-[#FFD400]'
                  : 'border-transparent hover:text-[#0C4A6E]'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => goPage('/about')}
            className={`pb-1 transition-colors border-b-2 cursor-pointer ${
              currentPath === '/about'
                ? 'text-[#0B2E52] border-[#FFD400]'
                : 'border-transparent hover:text-[#0B2E52]'
            }`}
          >
            About
          </button>
          <button
            type="button"
            onClick={() => goPage('/corporate')}
            className={`pb-1 transition-colors border-b-2 cursor-pointer ${
              currentPath === '/corporate'
                ? 'text-[#EF232A] border-[#EF232A]'
                : 'border-transparent text-[#EF232A] hover:border-[#EF232A]'
            }`}
          >
            Corporate
          </button>
          <button
            type="button"
            onClick={() => goPage('/contact')}
            className={`pb-1 transition-colors border-b-2 cursor-pointer ${
              currentPath === '/contact'
                ? 'text-[#0B2E52] border-[#FFD400]'
                : 'border-transparent hover:text-[#0B2E52]'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right Controls: Retail/Wholesale Switch + Track + Bag */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Retail / Wholesale Toggle */}
          <div className="hidden sm:inline-flex border border-slate-200 rounded p-0.5 bg-[#EEF8FD] text-xs">
            <button
              onClick={() => onChangePricingMode('retail')}
              className={`px-3 py-1.5 rounded-sm font-semibold transition-all ${
                pricingMode === 'retail'
                  ? 'bg-[#2B9FD9] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Retail
            </button>
            <button
              onClick={() => onChangePricingMode('wholesale')}
              className={`px-3 py-1.5 rounded-sm font-semibold transition-all ${
                pricingMode === 'wholesale'
                  ? 'bg-[#EF232A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wholesale
            </button>
          </div>

          {/* Global Quick Search Button */}
          <button
            type="button"
            onClick={onOpenSearch}
            title="Search footwear"
            aria-label="Search footwear"
            className="p-2 border border-slate-200 rounded text-slate-700 hover:border-[#2B9FD9] hover:text-[#0C4A6E] bg-white transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Subtle Boutique Audio Toggle */}
          <button
            onClick={toggleAudio}
            title={audioMuted ? 'Turn on boutique shelf sounds' : 'Mute boutique shelf sounds'}
            aria-label={audioMuted ? 'Unmute sounds' : 'Mute sounds'}
            className="p-2 border border-slate-200 rounded text-slate-600 hover:border-[#2B9FD9] hover:text-[#0C4A6E] transition-colors cursor-pointer"
          >
            {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#2B9FD9]" />}
          </button>

          {/* Order Tracker Button */}
          <button
            onClick={onOpenTracker}
            title="Track an order"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:border-[#2B9FD9] hover:text-[#0C4A6E] transition-colors cursor-pointer"
          >
            <PackageSearch className="w-4 h-4" />
            <span>Track</span>
          </button>

          {/* Saved Rack (Wishlist) Button */}
          <button
            onClick={onOpenSaved}
            title="My Saved Rack"
            aria-label="Open saved favorites"
            className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-700 hover:border-[#EF232A] hover:text-[#EF232A] bg-white transition-colors cursor-pointer"
          >
            <Heart className={`w-4 h-4 ${savedCount > 0 ? 'text-[#EF232A] fill-current' : 'text-slate-600'}`} />
            <span className="hidden xl:inline">Saved</span>
            {savedCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0C4A6E] text-white text-[10px] font-bold inline-flex items-center justify-center">
                {savedCount}
              </span>
            )}
          </button>

          {/* Bag Button with Warm Orange Counter */}
          <button
            onClick={onOpenBag}
            className="inline-flex items-center gap-2 px-3 py-2 border border-slate-200 rounded text-xs font-semibold text-slate-900 hover:border-[#2B9FD9] bg-white transition-all active:scale-[0.97]"
          >
            <ShoppingBag className="w-4 h-4 text-[#0C4A6E]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#EF232A] text-white text-[11px] font-bold inline-flex items-center justify-center">
              {bagCount}
            </span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 border border-slate-200 rounded text-slate-700"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Native Mobile App Sub-Bar: Instant Retail/Bulk Toggle + Quick Sizes & Track */}
      <div className="sm:hidden border-t border-slate-100 bg-[#F7FAFC] px-3 py-1.5 flex items-center justify-between gap-2">
        <div className="inline-flex border border-slate-200 rounded p-0.5 bg-white text-[11px]">
          <button
            type="button"
            onClick={() => onChangePricingMode('retail')}
            className={`px-2.5 py-1 rounded-xs font-semibold transition-all ${
              pricingMode === 'retail' ? 'bg-[#2B9FD9] text-white' : 'text-slate-600'
            }`}
          >
            Retail
          </button>
          <button
            type="button"
            onClick={() => onChangePricingMode('wholesale')}
            className={`px-2.5 py-1 rounded-xs font-semibold transition-all ${
              pricingMode === 'wholesale' ? 'bg-[#EF232A] text-white' : 'text-slate-600'
            }`}
          >
            Bulk (6+)
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded text-[11px] font-semibold text-[#0B2E52]"
          >
            <Ruler className="w-3 h-3 text-[#2B9FD9]" />
            <span>Sizes</span>
          </button>
          <button
            type="button"
            onClick={onOpenTracker}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-200 rounded text-[11px] font-semibold text-[#0B2E52]"
          >
            <PackageSearch className="w-3 h-3 text-[#2B9FD9]" />
            <span>Track</span>
          </button>
        </div>
      </div>
    </header>

      {/* Animated Mobile Slide-Over Side Drawer (Rendered OUTSIDE blurred header so fixed & scroll-lock work 100% on iOS/Android) */}
      <AnimatePresence>
        {mobileOpen && (
          <div
            data-lenis-prevent
            className="lg:hidden fixed inset-0 z-[95] flex justify-end touch-none"
          >
            {/* Dimmed Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#071E36]/55 backdrop-blur-[2px]"
            />

            {/* Sliding Pure-White Navigation Panel */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-[84vw] max-w-[330px] h-[100dvh] bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between overflow-y-auto overscroll-contain touch-pan-y"
            >
              <div>
                {/* Top Solid Pure-Yellow Accent Bar */}
                <div className="h-1.5 w-full bg-[#FFD400]" />

                {/* Drawer Brand Header */}
                <div className="px-4 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/brand/muabbys-crest.webp"
                      alt="Muabby's Collection"
                      className="w-10 h-10 object-contain"
                    />
                    <div>
                      <div className="font-editorial text-lg font-bold tracking-[0.1em] uppercase text-[#0B2E52] leading-none">
                        MUABBY'S
                      </div>
                      <div className="text-[9px] tracking-[0.26em] uppercase text-[#2B9FD9] font-semibold mt-0.5">
                        COLLECTION
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-2 border border-slate-200 rounded text-slate-600 hover:text-[#0B2E52] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Pricing Mode Switch inside Drawer */}
                <div className="p-4 border-b border-slate-100">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-2">
                    Shopping Mode
                  </div>
                  <div className="grid grid-cols-2 bg-[#EEF8FD] p-1 rounded border border-sky-100 gap-1">
                    <button
                      type="button"
                      onClick={() => onChangePricingMode('retail')}
                      className={`py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                        pricingMode === 'retail' ? 'bg-[#2B9FD9] text-white shadow-xs' : 'text-slate-700'
                      }`}
                    >
                      Retail (1+)
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangePricingMode('wholesale')}
                      className={`py-2 text-xs font-semibold rounded-sm transition-colors cursor-pointer ${
                        pricingMode === 'wholesale' ? 'bg-[#EF232A] text-white shadow-xs' : 'text-slate-700'
                      }`}
                    >
                      Wholesale (6+)
                    </button>
                  </div>
                </div>

                {/* Staggered Category Links */}
                <div className="p-4 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 mb-2">
                    Browse Footwear
                  </div>
                  {['All', ...navCategories].map((cat, idx) => {
                    const isAct = activeCategory === cat;
                    return (
                      <motion.button
                        key={cat}
                        type="button"
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.24, delay: 0.04 * idx }}
                        onClick={() => handleCatClick(cat)}
                        className={`w-full py-2.5 px-3.5 border text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          isAct
                            ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0B2E52]'
                            : 'border-slate-200/80 text-slate-700 hover:border-[#2B9FD9]'
                        }`}
                      >
                        <span>{cat === 'All' ? 'All Footwear' : cat}</span>
                        <ChevronRight className="w-4 h-4 text-[#2B9FD9]" />
                      </motion.button>
                    );
                  })}

                  <motion.button
                    type="button"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, delay: 0.22 }}
                    onClick={() => goPage('/', 'shoe-rack')}
                    className="w-full py-2.5 px-3.5 border border-slate-200/80 text-left text-xs font-semibold text-[#0B2E52] flex items-center justify-between hover:border-[#2B9FD9] cursor-pointer"
                  >
                    <span>Boutique Shoe Rack</span>
                    <ChevronRight className="w-4 h-4 text-[#2B9FD9]" />
                  </motion.button>

                  {/* Company & Corporate Pages in Mobile Side Drawer */}
                  <div className="pt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Company &amp; Trade
                  </div>
                  <button
                    type="button"
                    onClick={() => goPage('/about')}
                    className={`w-full py-2.5 px-3.5 border text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      currentPath === '/about'
                        ? 'border-[#FFD400] bg-[#EEF8FD] text-[#0B2E52]'
                        : 'border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <span>About Muabby's Collection</span>
                    <ChevronRight className="w-4 h-4 text-[#2B9FD9]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goPage('/corporate')}
                    className={`w-full py-2.5 px-3.5 border text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      currentPath === '/corporate'
                        ? 'border-[#EF232A] bg-[#FEF2F2] text-[#EF232A]'
                        : 'border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <span>Company &amp; Bulk Quotes</span>
                    <ChevronRight className="w-4 h-4 text-[#EF232A]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goPage('/contact')}
                    className={`w-full py-2.5 px-3.5 border text-left text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      currentPath === '/contact'
                        ? 'border-[#FFD400] bg-[#EEF8FD] text-[#0B2E52]'
                        : 'border-slate-200/80 text-slate-700'
                    }`}
                  >
                    <span>Contact Office &amp; Hours</span>
                    <ChevronRight className="w-4 h-4 text-[#2B9FD9]" />
                  </button>

                  <motion.button
                    type="button"
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, delay: 0.26 }}
                    onClick={() => goPage('/', 'wholesale')}
                    className="mt-2 w-full py-3 px-3.5 bg-[#EF232A] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-between cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Boxes className="w-4 h-4 text-rose-100" />
                      <span>Wholesale Pack Studio</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-rose-100" />
                  </motion.button>
                </div>
              </div>

              {/* Drawer Utility Footer */}
              <div className="p-4 border-t border-slate-200 bg-[#F7FAFC] grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSaved?.();
                  }}
                  className="py-2.5 px-2 bg-white border border-slate-200 text-[11px] font-semibold text-[#0B2E52] flex flex-col items-center gap-1 cursor-pointer"
                >
                  <Heart className="w-4 h-4 text-[#2B9FD9]" />
                  <span>Saved ({savedCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSizeGuide?.();
                  }}
                  className="py-2.5 px-2 bg-white border border-slate-200 text-[11px] font-semibold text-[#0B2E52] flex flex-col items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-4 h-4 text-[#2B9FD9]" />
                  <span>Sizes</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenTracker?.();
                  }}
                  className="py-2.5 px-2 bg-white border border-slate-200 text-[11px] font-semibold text-[#0B2E52] flex flex-col items-center gap-1 cursor-pointer"
                >
                  <PackageSearch className="w-4 h-4 text-[#2B9FD9]" />
                  <span>Track</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
