import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Trash2, ShoppingBag, MessageCircle, Eye } from 'lucide-react';
import { buildWishlistWhatsAppUrl } from '../lib/whatsapp';
import WhatsAppLogo from './WhatsAppLogo';

export default function SavedRackDrawer({
  open,
  savedProducts = [],
  settings,
  pricingMode = 'retail',
  onClose,
  onToggleSave,
  onClearSaved,
  onAddToBag,
  onQuickView,
}) {
  if (!open) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex justify-end"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white w-full max-w-md h-full flex flex-col border-l border-slate-200 shadow-2xl"
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#EF232A] flex items-center justify-center">
                <Heart className="w-4 h-4 fill-current" />
              </div>
              <div>
                <h3 className="font-editorial text-xl font-bold text-slate-950 leading-none">
                  My Saved Rack ({savedProducts.length})
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Shortlist favorites or send all to Muabby on WhatsApp
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close saved rack"
              className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Saved List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {savedProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6">
                <Heart className="w-10 h-10 text-slate-300 mb-3" />
                <p className="font-editorial text-2xl text-slate-800">No saved pairs yet</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs leading-relaxed">
                  Tap the heart icon on any pair in the Showroom or Catalog to keep your personal shortlist right here.
                </p>
                <button
                  onClick={onClose}
                  className="mt-5 px-5 py-2.5 bg-[#2B9FD9] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Explore Footwear
                </button>
              </div>
            ) : (
              savedProducts.map((product) => {
                const price = pricingMode === 'wholesale' ? product.wholesale_price : product.retail_price;
                return (
                  <div
                    key={product.slug}
                    className="flex gap-3 p-3 border border-slate-200 bg-white hover:border-[#2B9FD9] transition-colors"
                  >
                    <img
                      src={product.image_url}
                      alt={product.name}
                      onClick={() => {
                        onClose();
                        onQuickView?.(product);
                      }}
                      className="w-20 h-20 object-cover bg-[#F7FAFC] border border-slate-100 shrink-0 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-slate-900 leading-snug line-clamp-2">
                            {product.name}
                          </h4>
                          <button
                            type="button"
                            onClick={() => onToggleSave(product)}
                            aria-label="Remove saved pair"
                            className="text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="text-xs font-bold text-[#0C4A6E]">GHS {price}</span>
                          <span className="text-[10px] text-slate-400">
                            {pricingMode === 'wholesale'
                              ? `/ pair (${product.wholesale_moq}+)`
                              : `Bulk: GHS ${product.wholesale_price}`}
                          </span>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            onAddToBag(product, pricingMode, 42, null, rect);
                          }}
                          className="flex-1 py-1.5 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-[10px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <ShoppingBag className="w-3 h-3" />
                          <span>{pricingMode === 'wholesale' ? `Pack ${product.wholesale_moq}` : 'Pack Size 42'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onQuickView?.(product);
                          }}
                          className="px-2.5 py-1.5 border border-slate-200 hover:border-[#0C4A6E] text-slate-700 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer Actions */}
          {savedProducts.length > 0 && (
            <div className="p-4 border-t border-slate-200 bg-[#F7FAFC] space-y-2.5">
              <a
                href={buildWishlistWhatsAppUrl(settings, savedProducts, pricingMode)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppLogo className="w-4 h-4" />
                <span>Send {savedProducts.length}-Pair Shortlist on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={onClearSaved}
                className="w-full py-2 text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
              >
                Clear Saved Rack
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
