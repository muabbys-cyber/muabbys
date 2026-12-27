import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, Eye, Plus, Heart, ShoppingBag, Clock } from 'lucide-react';
import { boutiqueAudio } from '../lib/boutiqueAudio';
import { ProductGridSkeleton } from './Skeletons';
import { shareProductToWhatsAppChat } from '../lib/shareProduct';
import { getStoreCategories } from '../lib/supabase';
import WhatsAppLogo from './WhatsAppLogo';

const GENDERS = ['All', 'Men', 'Ladies', 'Kids', 'Unisex'];
const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export default function ProductGrid({
  products,
  settings,
  isLoading = false,
  activeCategory,
  onSelectCategory,
  pricingMode,
  onChangePricingMode,
  onAddToBag,
  onQuickView,
  savedSlugs = [],
  onToggleSave,
}) {
  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(16);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [onFootMap, setOnFootMap] = useState({});
  const [loadedImgMap, setLoadedImgMap] = useState({});

  const dynamicCategories = useMemo(
    () => ['All', ...getStoreCategories(settings, products)],
    [settings, products]
  );

  const preorderProducts = useMemo(
    () => products.filter((p) => Boolean(p.is_preorder)),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk =
        activeCategory === 'All'
          ? true
          : activeCategory === 'Pre-Order'
          ? Boolean(p.is_preorder)
          : p.category === activeCategory;
      const pGender = p.gender || 'Unisex';
      const genderOk =
        genderFilter === 'All'
          ? true
          : genderFilter === 'Unisex'
          ? pGender === 'Unisex'
          : pGender === genderFilter || (genderFilter !== 'Kids' && pGender === 'Unisex');
      const hay = `${p.name || ''} ${p.category || ''} ${pGender} ${p.material || ''} ${p.color || ''} ${p.description || ''} ${p.badge || ''}`.toLowerCase();
      const qOk =
        !q ||
        (['beck', 'becks', 'birk', 'birks', 'birkenstock'].includes(q)
          ? hay.includes('cork') || hay.includes('birk') || hay.includes('beck') || hay.includes('birkenstock')
          : hay.includes(q));
      return catOk && genderOk && qOk;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) =>
        pricingMode === 'wholesale' ? a.wholesale_price - b.wholesale_price : a.retail_price - b.retail_price
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) =>
        pricingMode === 'wholesale' ? b.wholesale_price - a.wholesale_price : b.retail_price - a.retail_price
      );
    }
    return list;
  }, [products, activeCategory, genderFilter, search, sortBy, pricingMode]);

  const shown = filtered.slice(0, visibleCount);
  const getSize = (p) => selectedSizes[p.slug] || (p.sizes && p.sizes[2]) || 42;

  return (
    <section id="collection" className="bg-white py-8 sm:py-16">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Editorial Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5 pb-4 sm:pb-6 border-b border-slate-200">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
              The Catalog · {filtered.length} Available
            </p>
            <h2 className="font-editorial text-2xl sm:text-4xl font-medium text-slate-950 mt-0.5 sm:mt-1">
              {activeCategory === 'All'
                ? 'All Handcrafted Footwear'
                : activeCategory === 'Pre-Order'
                ? 'Pre-Order Footwear Drops'
                : activeCategory}
            </h2>
          </div>

          {/* Pricing Mode Switch + Search + Sort */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex border border-slate-200 bg-[#EEF8FD] p-0.5 text-xs">
              <button
                onClick={() => onChangePricingMode('retail')}
                className={`px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                  pricingMode === 'retail' ? 'bg-[#2B9FD9] text-white' : 'text-slate-600'
                }`}
              >
                Retail
              </button>
              <button
                onClick={() => onChangePricingMode('wholesale')}
                className={`px-3 py-1.5 font-semibold transition-colors cursor-pointer ${
                  pricingMode === 'wholesale' ? 'bg-[#EF232A] text-white' : 'text-slate-600'
                }`}
              >
                Wholesale (6+)
              </button>
            </div>

            <div className="relative flex-1 sm:flex-none sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(24);
                }}
                placeholder="Search navy, suede, loafer..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-200 bg-white focus:outline-none focus:border-[#2B9FD9]"
              />
            </div>

            <div className="relative inline-flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-8 pr-7 py-2 text-xs border border-slate-200 bg-white text-slate-700 font-medium focus:outline-none focus:border-[#2B9FD9]"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Dynamic Pre-Order Drops Spotlight Strip (Auto-shows whenever Abigail has active Pre-Order items!) */}
        {preorderProducts.length > 0 && activeCategory !== 'Pre-Order' && (
          <div className="mt-4 bg-[#0B2E52] text-white border-l-4 border-[#FFD400] px-3.5 py-3 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="px-2 py-0.5 bg-[#FFD400] text-[#0B2E52] text-[10px] font-extrabold uppercase tracking-wider shrink-0">
                Pre-Order Open
              </span>
              <span className="text-xs sm:text-[13px] text-sky-100 truncate">
                <strong>{preorderProducts.length}</strong> incoming &amp; made-to-order{' '}
                {preorderProducts.length === 1 ? 'style' : 'styles'} available to reserve now.
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                boutiqueAudio.playShelfPickup();
                onSelectCategory('Pre-Order');
                setVisibleCount(24);
              }}
              className="px-3 py-1.5 bg-[#FFD400] hover:bg-[#f2c900] text-[#0B2E52] text-[11px] font-bold uppercase tracking-wider cursor-pointer shrink-0 transition-colors"
            >
              View Pre-Orders ({preorderProducts.length})
            </button>
          </div>
        )}

        {/* Category + Men / Ladies / Kids / Unisex Filter Strips */}
        <div className="py-3 sm:py-5 space-y-2.5">
          <div className="flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-1.5 sm:gap-2">
              {[...dynamicCategories, ...(preorderProducts.length > 0 ? ['Pre-Order'] : [])].map((cat) => {
                const count =
                  cat === 'All'
                    ? products.length
                    : cat === 'Pre-Order'
                    ? preorderProducts.length
                    : products.filter((p) => p.category === cat).length;
                const isAct = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      boutiqueAudio.playShelfPickup();
                      onSelectCategory(cat);
                      setVisibleCount(16);
                    }}
                    className={`px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold border transition-all whitespace-nowrap cursor-pointer ${
                      isAct
                        ? cat === 'Pre-Order'
                          ? 'bg-[#FFD400] text-[#0B2E52] border-[#0B2E52] font-bold'
                          : 'bg-[#0C4A6E] text-white border-[#0C4A6E]'
                        : cat === 'Pre-Order'
                        ? 'bg-[#FEFCE8] text-[#0B2E52] border-[#FFD400] hover:bg-[#FFD400]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-[#2B9FD9] hover:text-[#0C4A6E]'
                    }`}
                  >
                    {cat} <span className="opacity-70 ml-0.5 sm:ml-1">({count})</span>
                  </button>
                );
              })}
            </div>
            <span className="hidden md:inline text-xs text-slate-500 shrink-0">
              {pricingMode === 'wholesale'
                ? 'Wholesale rates shown per pair (minimum 6 pairs, mix sizes freely)'
                : 'Hover any photo & tap a size to pack straight into the shoebox'}
            </span>
          </div>

          {/* Slim Men / Ladies / Kids / Unisex Filter Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0">
              Shop For:
            </span>
            {GENDERS.map((g) => {
              const active = genderFilter === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => {
                    boutiqueAudio.playShelfPickup();
                    setGenderFilter(g);
                    setVisibleCount(16);
                  }}
                  className={`px-2.5 py-1 text-[11px] font-bold border whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2B9FD9] text-white border-[#2B9FD9]'
                      : 'bg-[#F7FAFC] text-slate-600 border-slate-200 hover:border-[#2B9FD9] hover:text-[#0B2E52]'
                  }`}
                >
                  {g === 'All' ? 'Everyone' : g}
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial 1px-Bordered White Product Grid with Material Skeletons & Smooth Spring Layout Glide */}
        {isLoading ? (
          <ProductGridSkeleton count={8} />
        ) : shown.length === 0 ? (
          <div className="border border-slate-200 bg-[#F7FAFC] py-16 text-center">
            <p className="font-editorial text-2xl text-slate-800">No matching footwear found</p>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search or switching category.</p>
            <button
              onClick={() => {
                setSearch('');
                setGenderFilter('All');
                onSelectCategory('All');
              }}
              className="mt-4 px-5 py-2.5 bg-[#2B9FD9] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Show All Footwear
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-5">
            <AnimatePresence mode="popLayout">
              {shown.map((product) => {
                const price = pricingMode === 'wholesale' ? product.wholesale_price : product.retail_price;
                const chosenSize = getSize(product);
                const hasOnFoot = Boolean(product.onfoot_image_url);
                const forceOnFoot = Boolean(onFootMap[product.slug]);
                const isSaved = savedSlugs.includes(product.slug);

                return (
                  <motion.article
                    key={product.id || product.slug}
                    layout
                    initial={{ opacity: 0, scale: 0.96, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{
                      layout: { type: 'spring', stiffness: 320, damping: 28 },
                      duration: 0.34,
                      ease: EDITORIAL_EASE,
                    }}
                    className="group bg-white border border-slate-200 hover:border-[#2B9FD9] hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col"
                  >
                    {/* Image Stage with Shimmer Skeleton + Studio <-> On-Foot Crossfade + Quick-Size Hover Strip */}
                    <div
                      data-cursor="INSPECT"
                      onClick={() => onQuickView(product)}
                      className="relative aspect-square bg-[#F7FAFC] border-b border-slate-100 overflow-hidden cursor-pointer"
                    >
                      {!loadedImgMap[product.slug] && (
                        <div aria-hidden="true" className="absolute inset-0 skeleton-shimmer" />
                      )}
                      <img
                        src={product.image_url}
                        alt={product.name}
                        loading="lazy"
                        onLoad={() => setLoadedImgMap((m) => ({ ...m, [product.slug]: true }))}
                        onError={() => setLoadedImgMap((m) => ({ ...m, [product.slug]: true }))}
                        className={`w-full h-full object-cover transition-all duration-500 ease-out group-hover:scale-105 ${
                          !loadedImgMap[product.slug]
                            ? 'opacity-0'
                            : hasOnFoot && forceOnFoot
                            ? 'opacity-0'
                            : hasOnFoot
                            ? 'group-hover:opacity-0'
                            : 'opacity-100'
                        }`}
                      />
                      {hasOnFoot && (
                        <img
                          src={product.onfoot_image_url}
                          alt={`${product.name} on foot`}
                          loading="lazy"
                          className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-out ${
                            forceOnFoot
                              ? 'opacity-100 scale-100'
                              : 'opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100'
                          }`}
                        />
                      )}

                      {/* Top Left Category Pill + Pre-Order / Optional Badge */}
                      <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1">
                        <span className="bg-white/95 border border-slate-200 text-slate-800 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5">
                          {product.category}
                        </span>
                        {product.is_preorder ? (
                          <span className="bg-[#FFD400] text-[#0B2E52] border border-[#0B2E52]/20 text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 shadow-2xs">
                            Pre-Order
                          </span>
                        ) : (
                          product.badge && (
                            <span
                              className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 ${
                                product.badge === 'Signature Pair' ||
                                product.badge === 'Statement' ||
                                product.badge === 'Wholesale Pack'
                                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                                  : 'bg-[#EEF8FD] text-[#0C4A6E]'
                              }`}
                            >
                              {product.badge}
                            </span>
                          )
                        )}
                      </div>

                      {/* Top Right Heart Save + WhatsApp Share + Quick View Eye */}
                      <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
                        {onToggleSave && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSave(product);
                            }}
                            aria-label={isSaved ? 'Remove from My Rack' : 'Save to My Rack'}
                            className={`w-8 h-8 rounded-full border flex items-center justify-center shadow-xs transition-all cursor-pointer ${
                              isSaved
                                ? 'bg-[#EF232A] border-[#EF232A] text-white'
                                : 'bg-white/95 border-slate-200 text-slate-500 hover:border-[#EF232A] hover:text-[#EF232A]'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            shareProductToWhatsAppChat(product, settings);
                          }}
                          title="Share pair on WhatsApp"
                          aria-label="Share on WhatsApp"
                          className="w-8 h-8 rounded-full bg-white/95 border border-slate-200 hover:border-emerald-500 flex items-center justify-center shadow-xs transition-all cursor-pointer"
                        >
                          <WhatsAppLogo className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickView(product);
                          }}
                          aria-label="Quick view"
                          className="w-8 h-8 rounded-full bg-white/95 border border-slate-200 text-slate-700 hover:border-[#2B9FD9] hover:text-[#0C4A6E] flex items-center justify-center shadow-xs opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* On-Foot Pill (top-right shifted cleanly when available) */}
                      {hasOnFoot && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOnFootMap((m) => ({ ...m, [product.slug]: !m[product.slug] }));
                          }}
                          className="absolute bottom-2.5 md:group-hover:bottom-14 right-2.5 bg-white/95 border border-slate-200 text-[#0C4A6E] text-[10px] font-bold uppercase tracking-wider px-2 py-1 transition-all duration-200 cursor-pointer z-10"
                        >
                          {forceOnFoot ? 'Studio' : 'On-Foot'}
                        </button>
                      )}

                      {/* DESKTOP HOVER QUICK-SIZE STRIP: Tap Any Size -> Immediate Launch Into 3D Shoebox */}
                      {(product.in_stock || product.is_preorder) && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="hidden md:block absolute inset-x-0 bottom-0 z-20 bg-white/96 border-t border-slate-200 px-2.5 py-2 translate-y-full group-hover:translate-y-0 transition-transform duration-250 ease-out"
                        >
                          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.14em] text-[#0C4A6E] mb-1.5">
                            <span className="inline-flex items-center gap-1">
                              <ShoppingBag className="w-3 h-3 text-[#EF232A]" />
                              Quick Pack to Box
                            </span>
                            <span className="text-[#2B9FD9]">Tap Size</span>
                          </div>
                          <div className="grid grid-cols-6 gap-1">
                            {(product.sizes || [40, 41, 42, 43, 44, 45]).slice(0, 6).map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedSizes((s) => ({ ...s, [product.slug]: sz }));
                                  const cardEl = e.currentTarget.closest('article');
                                  const imgEl = cardEl?.querySelector('img');
                                  const rect = (imgEl || e.currentTarget).getBoundingClientRect();
                                  onAddToBag(product, pricingMode, sz, null, rect);
                                }}
                                className="py-1 text-[11px] font-bold border border-slate-200 bg-white text-slate-800 hover:bg-[#EF232A] hover:border-[#EF232A] hover:text-white transition-colors cursor-pointer"
                              >
                                {sz}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {!product.in_stock && !product.is_preorder && (
                        <div className="absolute inset-0 bg-white/75 flex items-center justify-center">
                          <span className="bg-slate-900 text-white text-xs font-bold uppercase tracking-widest px-3 py-1.5">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Card Info + Sizes + Add Button */}
                    <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2 sm:gap-3">
                      <div>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">{product.material}</p>
                        <h3
                          onClick={() => onQuickView(product)}
                          className="text-[12px] sm:text-sm font-semibold text-slate-900 mt-0.5 leading-snug line-clamp-2 cursor-pointer hover:text-[#2B9FD9] transition-colors"
                        >
                          {product.name}
                        </h3>
                        <div className="mt-1.5 sm:mt-2 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                          <span className="text-[13px] sm:text-base font-bold text-[#0C4A6E]">
                            GHS {price}
                          </span>
                          {pricingMode === 'wholesale' ? (
                            <span className="text-[10px] sm:text-[11px] font-semibold text-[#EF232A]">
                              / pair ({product.wholesale_moq}+)
                            </span>
                          ) : (
                            <span className="text-[10px] sm:text-[11px] text-slate-400">
                              Bulk: {product.wholesale_price}
                            </span>
                          )}
                        </div>
                        {product.is_preorder && (
                          <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-[#0B2E52] bg-[#FEFCE8] border border-[#FFD400] px-1.5 py-0.5">
                            <Clock className="w-2.5 h-2.5 shrink-0" />
                            <span className="truncate">{product.preorder_eta || 'Ready in 5–7 days'}</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 sm:space-y-2">
                        {/* Compact Size Picker (supports numeric & custom sizes!) */}
                        <div className="flex flex-wrap gap-1">
                          {(product.sizes || ['40', '41', '42', '43', '44', '45']).slice(0, 6).map((sz) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => setSelectedSizes((s) => ({ ...s, [product.slug]: sz }))}
                              className={`flex-1 min-w-[28px] px-1 py-0.5 text-[10px] sm:text-[11px] border transition-colors cursor-pointer text-center ${
                                String(chosenSize) === String(sz)
                                  ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E] font-bold'
                                  : 'border-slate-200 text-slate-500 hover:border-slate-400'
                              }`}
                            >
                              {sz}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          disabled={!product.in_stock && !product.is_preorder}
                          onClick={(e) => {
                            const cardEl = e.currentTarget.closest('article');
                            const imgEl = cardEl?.querySelector('img');
                            const rect = (imgEl || e.currentTarget).getBoundingClientRect();
                            onAddToBag(product, pricingMode, chosenSize, null, rect);
                          }}
                          className={`w-full py-2 sm:py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1 sm:gap-1.5 transition-all active:scale-[0.98] disabled:opacity-40 cursor-pointer ${
                            product.is_preorder
                              ? 'bg-[#0B2E52] hover:bg-[#071E36] text-[#FFD400]'
                              : pricingMode === 'wholesale'
                              ? 'bg-[#EF232A] hover:bg-[#D1171E] text-white'
                              : 'bg-[#2B9FD9] hover:bg-[#1B86BC] text-white'
                          }`}
                        >
                          <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span>
                            {product.is_preorder
                              ? pricingMode === 'wholesale'
                                ? `Pre-Order ${product.wholesale_moq}`
                                : `Pre-Order · ${chosenSize}`
                              : pricingMode === 'wholesale'
                              ? `Pack ${product.wholesale_moq}`
                              : `Add · Size ${chosenSize}`}
                          </span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Bold High-Visibility Red "Show More Footwear" Button */}
        {visibleCount < filtered.length && (
          <div className="mt-8 sm:mt-10 text-center">
            <button
              onClick={() => setVisibleCount((c) => c + 16)}
              className="px-8 py-3.5 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs sm:text-[13px] font-bold uppercase tracking-[0.14em] shadow-md hover:shadow-lg transition-all active:scale-[0.98] cursor-pointer"
            >
              Show More Footwear ({filtered.length - visibleCount} more)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
