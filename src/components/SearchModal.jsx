import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ShoppingBag, Clock } from 'lucide-react';
import { getStoreCategories } from '../lib/supabase';

/**
 * Instant Global Search Modal for Muabby's Collection (accessible from Navbar on every page)
 */
export default function SearchModal({
  open,
  onClose,
  products = [],
  settings,
  pricingMode = 'retail',
  onQuickView,
  onAddToBag,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const categories = useMemo(
    () => ['All', ...getStoreCategories(settings, products)],
    [settings, products]
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      const hay = `${p.name || ''} ${p.category || ''} ${p.gender || ''} ${p.color || ''} ${p.material || ''} ${p.description || ''} ${p.badge || ''}`.toLowerCase();
      if (['beck', 'becks', 'birk', 'birks', 'birkenstock'].includes(q)) {
        return hay.includes('cork') || hay.includes('birk') || hay.includes('beck') || hay.includes('birkenstock');
      }
      return hay.includes(q);
    });
  }, [products, query, category]);

  const isWholesale = pricingMode === 'wholesale';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
          data-lenis-prevent
          className="fixed inset-0 z-[100] bg-[#071E36]/60 backdrop-blur-[2px] flex items-start sm:items-center justify-center p-3 sm:p-6 pt-12 sm:pt-6"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-4xl max-h-[86dvh] bg-white border border-slate-200 border-t-4 border-t-[#FFD400] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Search Input Header */}
            <div className="p-3.5 sm:p-5 border-b border-slate-200 flex items-center gap-3 bg-white">
              <Search className="w-5 h-5 text-[#2B9FD9] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Birk / Beck sandals, slippers, loafers, half shoes, Ahenema..."
                className="flex-1 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="p-2 border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-[#2B9FD9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Category Quick Filter Row */}
            <div className="px-3.5 sm:px-5 py-2.5 border-b border-slate-100 bg-[#F7FAFC] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B2E52] text-white border-[#0B2E52]'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-[#2B9FD9]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Matching Results Grid */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 sm:p-5 bg-[#F8FAFC]">
              {results.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="font-editorial text-xl text-[#0B2E52]">No matching pairs found</p>
                  <p className="text-xs text-slate-500">
                    Try searching &ldquo;Birk&rdquo;, &ldquo;Beck&rdquo;, &ldquo;slippers&rdquo;, &ldquo;loafer&rdquo;, &ldquo;denim&rdquo;, or &ldquo;Ahenema&rdquo;.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500 mb-3">
                    Showing {Math.min(results.length, 24)} of {results.length} matching pairs
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                    {results.slice(0, 24).map((p) => {
                      const price = isWholesale ? p.wholesale_price : p.retail_price;
                      const defaultSize = (p.sizes && p.sizes[2]) || (p.sizes && p.sizes[0]) || 42;
                      return (
                        <div
                          key={p.slug || p.id}
                          onClick={() => {
                            onClose?.();
                            onQuickView?.(p);
                          }}
                          className="bg-white border border-slate-200 hover:border-[#2B9FD9] p-2.5 sm:p-3 flex flex-col justify-between gap-2.5 cursor-pointer transition-colors"
                        >
                          <div className="relative aspect-square bg-[#F7FAFC] flex items-center justify-center p-2 overflow-hidden">
                            <img
                              src={p.image_url}
                              alt={p.name}
                              loading="lazy"
                              className="max-h-full max-w-full object-contain"
                            />
                            {p.is_preorder && (
                              <span className="absolute top-1.5 left-1.5 bg-[#FFD400] text-[#0B2E52] px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider inline-flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5" />
                                Pre-Order
                              </span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <p className="text-[9.5px] font-bold uppercase tracking-wider text-[#2B9FD9] truncate">
                              {p.category} · {p.gender || 'Unisex'}
                            </p>
                            <h4 className="font-editorial text-sm sm:text-base font-semibold text-slate-900 leading-snug line-clamp-1">
                              {p.name}
                            </h4>
                            <div className="pt-1 flex items-center justify-between gap-2">
                              <span className="text-xs sm:text-sm font-extrabold text-[#0B2E52]">
                                GHS {Number(price || 0).toLocaleString()}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddToBag?.(
                                    p,
                                    pricingMode,
                                    defaultSize,
                                    null,
                                    e.currentTarget.getBoundingClientRect()
                                  );
                                }}
                                className="bg-[#EF232A] hover:bg-[#D61920] text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                Add
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
