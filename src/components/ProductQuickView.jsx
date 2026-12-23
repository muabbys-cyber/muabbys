import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, ShieldCheck, Truck, Package, Ruler, Heart, MapPin, Share2 } from 'lucide-react';
import { buildQuickProductWhatsAppUrl } from '../lib/whatsapp';
import { getGhanaDeliveryRegions } from '../lib/deliveryRegions';
import { shareProductToWhatsAppChat, shareProductToWhatsAppStatus } from '../lib/shareProduct';
import WhatsAppLogo from './WhatsAppLogo';

export default function ProductQuickView({
  product,
  settings,
  initialMode,
  onClose,
  onAddToBag,
  onOpenSizeGuide,
  isSaved = false,
  onToggleSave,
}) {
  const [mode, setMode] = useState(initialMode || 'retail');
  const [size, setSize] = useState((product?.sizes && product.sizes[2]) || 42);
  const [packQty, setPackQty] = useState(product?.wholesale_moq || 6);
  const [viewTab, setViewTab] = useState('studio');
  const [regionId, setRegionId] = useState('kumasi');
  const [statusBusy, setStatusBusy] = useState(false);
  const [shareNote, setShareNote] = useState('');

  if (!product) return null;

  const regions = getGhanaDeliveryRegions(settings);
  const activeRegion = regions.find((r) => r.id === regionId) || regions[0];
  const freeThreshold = Number(settings?.free_delivery_threshold || 900);

  const isWholesale = mode === 'wholesale';
  const unitPrice = isWholesale ? product.wholesale_price : product.retail_price;
  const qty = isWholesale ? packQty : 1;
  const activeImg = viewTab === 'onfoot' && product.onfoot_image_url ? product.onfoot_image_url : product.image_url;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border border-slate-200 w-full max-w-3xl max-h-[92vh] overflow-y-auto grid grid-cols-1 md:grid-cols-12 shadow-2xl"
        >
          {/* Left Photo Panel */}
          <div className="md:col-span-6 bg-[#F7FAFC] border-b md:border-b-0 md:border-r border-slate-200 relative flex flex-col">
            <div className="aspect-square w-full overflow-hidden flex items-center justify-center">
              <img src={activeImg} alt={product.name} className="w-full h-full object-cover" />
            </div>

            {product.onfoot_image_url && (
              <div className="p-3 border-t border-slate-200 bg-white flex items-center gap-2">
                <button
                  onClick={() => setViewTab('studio')}
                  className={`flex-1 py-2 text-xs font-semibold border transition-colors ${
                    viewTab === 'studio'
                      ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  Product View
                </button>
                <button
                  onClick={() => setViewTab('onfoot')}
                  className={`flex-1 py-2 text-xs font-semibold border transition-colors ${
                    viewTab === 'onfoot'
                      ? 'border-[#0B2E52] bg-[#EEF8FD] text-[#071E36]'
                      : 'border-slate-200 text-slate-600'
                  }`}
                >
                  On-Foot View
                </button>
              </div>
            )}
          </div>

          {/* Right Editorial Details */}
          <div className="md:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B9FD9]">
                    {product.category} · {product.color}
                  </span>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-medium text-slate-950 leading-tight mt-1">
                    {product.name}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onToggleSave && (
                    <button
                      type="button"
                      onClick={() => onToggleSave(product)}
                      aria-label={isSaved ? 'Remove from saved rack' : 'Save pair'}
                      className={`p-1.5 border transition-colors cursor-pointer ${
                        isSaved
                          ? 'border-[#EF232A] bg-[#FEF2F2] text-[#EF232A]'
                          : 'border-slate-200 text-slate-500 hover:border-[#EF232A] hover:text-[#EF232A]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  )}
                  <button
                    onClick={onClose}
                    aria-label="Close"
                    className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mt-3">{product.description}</p>

              {product.is_preorder && (
                <div className="mt-3 px-3 py-2 bg-[#FEFCE8] border border-[#FFD400] border-l-4 border-l-[#0B2E52] text-xs text-[#0B2E52] flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-wider text-[10px]">Pre-Order Item</span>
                  <span className="font-semibold">{product.preorder_eta || 'Ready in 5–7 days'}</span>
                </div>
              )}

              {/* Mode Switch */}
              <div className="grid grid-cols-2 gap-2 mt-5 p-1 bg-[#EEF8FD] border border-sky-100">
                <button
                  onClick={() => setMode('retail')}
                  className={`py-2 text-xs font-semibold transition-colors ${
                    !isWholesale ? 'bg-[#2B9FD9] text-white' : 'text-slate-700'
                  }`}
                >
                  Single Pair · GHS {product.retail_price}
                </button>
                <button
                  onClick={() => setMode('wholesale')}
                  className={`py-2 text-xs font-semibold transition-colors ${
                    isWholesale ? 'bg-[#EF232A] text-white' : 'text-slate-700'
                  }`}
                >
                  Wholesale · GHS {product.wholesale_price}/pair
                </button>
              </div>

              {/* Price Summary */}
              <div className="mt-4 flex items-baseline justify-between border-y border-slate-100 py-3">
                <div>
                  <div className="text-xs text-slate-500">
                    {isWholesale ? `Wholesale Pack (${packQty} pairs)` : 'Retail Price (1 pair)'}
                  </div>
                  <div className="text-2xl font-bold text-[#0C4A6E]">
                    GHS {unitPrice * qty}
                  </div>
                </div>
                {isWholesale && (
                  <span className="text-xs font-semibold bg-[#FEE2E2] text-[#991B1B] px-2.5 py-1">
                    Save GHS {(product.retail_price - product.wholesale_price) * packQty}
                  </span>
                )}
              </div>

              {/* Size OR Pack Picker */}
              {!isWholesale ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-800">Select EU Size</span>
                    {onOpenSizeGuide && (
                      <button
                        type="button"
                        onClick={onOpenSizeGuide}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2B9FD9] hover:text-[#0C4A6E] underline cursor-pointer"
                      >
                        <Ruler className="w-3.5 h-3.5" />
                        <span>EU / UK / CM Guide</span>
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(product.sizes || [40, 41, 42, 43, 44, 45]).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSize(sz)}
                        className={`w-11 py-2 text-xs font-semibold border transition-colors ${
                          size === sz
                            ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                            : 'border-slate-200 text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <div className="text-xs font-semibold text-slate-800 mb-2">
                    Choose Wholesale Pack Size (Mixed EU 40–45)
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {[product.wholesale_moq || 6, 12, 24].map((cnt) => (
                      <button
                        key={cnt}
                        onClick={() => setPackQty(cnt)}
                        className={`py-2 text-xs font-semibold border transition-colors ${
                          packQty === cnt
                            ? 'border-[#0B2E52] bg-[#EEF8FD] text-[#071E36]'
                            : 'border-slate-200 text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        {cnt} Pairs
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Live Ghana Delivery Estimator */}
              <div className="mt-4 p-3 bg-[#F7FAFC] border border-slate-200">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0C4A6E]">
                    <MapPin className="w-3 h-3 text-[#0B2E52]" />
                    Ghana Delivery Estimator
                  </span>
                  <span className="text-[11px] font-bold text-[#0C4A6E]">
                    {unitPrice * qty >= freeThreshold || activeRegion.fee === 0
                      ? 'FREE'
                      : `GHS ${activeRegion.fee}`}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {regions.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRegionId(r.id)}
                      className={`px-2 py-1 text-[10px] font-semibold border transition-colors cursor-pointer ${
                        regionId === r.id
                          ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                      }`}
                    >
                      {r.shortLabel}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                  <span>{activeRegion.eta}</span>
                  {unitPrice * qty >= freeThreshold && activeRegion.fee > 0 && (
                    <span className="text-emerald-700 font-semibold">Free delivery unlocked</span>
                  )}
                </div>
              </div>

              {/* Trust Badges */}
              <div className="mt-5 grid grid-cols-3 gap-2 text-[11px] text-slate-600">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2B9FD9] shrink-0" />
                  <span>Inspected Craft</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#2B9FD9] shrink-0" />
                  <span>Ghana Delivery</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-[#0B2E52] shrink-0" />
                  <span>Bulk Ready</span>
                </div>
              </div>
            </div>

            {/* Dual Actions */}
            <div className="space-y-2.5 pt-2">
              <button
                disabled={!product.in_stock && !product.is_preorder}
                onClick={() => {
                  onAddToBag(product, mode, size, qty);
                  onClose();
                }}
                className={`w-full py-3.5 text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-40 cursor-pointer ${
                  product.is_preorder
                    ? 'bg-[#0B2E52] hover:bg-[#071E36] text-[#FFD400]'
                    : isWholesale
                    ? 'bg-[#EF232A] hover:bg-[#D1171E] text-white'
                    : 'bg-[#2B9FD9] hover:bg-[#1B86BC] text-white'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>
                  {product.is_preorder
                    ? isWholesale
                      ? `Pre-Order ${packQty}-Pair Pack`
                      : `Pre-Order EU ${size}`
                    : isWholesale
                    ? `Add ${packQty}-Pair Pack to Bag`
                    : `Add EU ${size} to Bag`}
                </span>
              </button>

              <a
                href={buildQuickProductWhatsAppUrl(settings, product, mode, size)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 border border-emerald-600/30 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppLogo className="w-4 h-4" />
                <span>Ask or Order on WhatsApp</span>
              </a>

              {/* Direct Share to WhatsApp Chats, Groups & Branded Status Poster */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                  Share This Pair on WhatsApp
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => shareProductToWhatsAppChat(product, settings)}
                    className="py-2.5 px-2.5 border border-slate-200 hover:border-emerald-500 bg-white text-[#0B2E52] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <WhatsAppLogo className="w-4 h-4" />
                    <span>Chat / Group</span>
                  </button>
                  <button
                    type="button"
                    disabled={statusBusy}
                    onClick={async () => {
                      setStatusBusy(true);
                      setShareNote('');
                      const res = await shareProductToWhatsAppStatus(product, settings);
                      setStatusBusy(false);
                      if (res?.mode === 'downloaded') {
                        setShareNote('Status image saved! Open WhatsApp Status to post it.');
                      } else if (res?.ok && !res?.cancelled) {
                        setShareNote('Ready to post on WhatsApp Status or Group!');
                      }
                    }}
                    className="py-2.5 px-2.5 border border-[#2B9FD9] bg-[#EEF8FD] hover:bg-[#DDF2FC] text-[#0B2E52] text-[11px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5 text-[#2B9FD9]" />
                    <span>{statusBusy ? 'Preparing...' : 'Post to Status'}</span>
                  </button>
                </div>
                {shareNote && (
                  <p className="text-[11px] font-semibold text-emerald-700 text-center">{shareNote}</p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
