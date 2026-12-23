import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, CreditCard, MessageCircle, CheckCircle2, ArrowLeft, ShoppingBag, MapPin, Printer, Tag } from 'lucide-react';
import { generateOrderCode, saveOrderToSupabase, validatePromoCode } from '../lib/supabase';
import { buildOrderWhatsAppUrl } from '../lib/whatsapp';
import { launchPaystackCheckout } from '../lib/paystack';
import { getGhanaDeliveryRegions } from '../lib/deliveryRegions';
import { openPrintableProforma } from '../lib/proforma';

export default function BagCheckoutDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}) {
  const [step, setStep] = useState('bag'); // 'bag' | 'checkout' | 'done'
  const [regionId, setRegionId] = useState('kumasi');
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: 'Kumasi',
    address: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [promoChecking, setPromoChecking] = useState(false);

  if (!open) return null;

  const regions = getGhanaDeliveryRegions(settings);
  const selectedRegion = regions.find((r) => r.id === regionId) || regions[0];

  const handleSelectRegion = (r) => {
    setRegionId(r.id);
    setForm((prev) => ({ ...prev, city: r.cityDefault }));
  };

  const subtotal = items.reduce((s, it) => s + it.qty * it.unit_price, 0);
  const totalPairs = items.reduce((s, it) => s + it.qty, 0);
  const discountAmount = appliedCoupon
    ? appliedCoupon.discount_type === 'percent'
      ? Math.round(subtotal * (Number(appliedCoupon.discount_value || 0) / 100))
      : Math.min(subtotal, Number(appliedCoupon.discount_value || 0))
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const freeThreshold = Number(settings?.free_delivery_threshold || 900);
  const rawFee = selectedRegion.fee;
  const deliveryFee = items.length === 0 || rawFee === 0 ? 0 : discountedSubtotal >= freeThreshold ? 0 : rawFee;
  const totalAmount = discountedSubtotal + deliveryFee;

  const handleApplyPromo = async () => {
    setPromoMsg('');
    setPromoChecking(true);
    const res = await validatePromoCode(promoInput, subtotal);
    setPromoChecking(false);
    if (!res.ok) {
      setAppliedCoupon(null);
      setPromoMsg(res.error);
      return;
    }
    setAppliedCoupon(res.coupon);
    setPromoMsg(`Code ${res.coupon.code} applied!`);
  };

  const orderType = items.every((i) => i.mode === 'wholesale')
    ? 'wholesale'
    : items.some((i) => i.mode === 'wholesale')
    ? 'mixed'
    : 'retail';

  const validateForm = () => {
    if (!form.name.trim()) return 'Please enter your full name.';
    if (!form.phone.trim() || form.phone.trim().length < 9) return 'Please enter a valid phone / WhatsApp number.';
    if (!form.city.trim()) return 'Please enter your city or town.';
    if (!form.address.trim()) return 'Please enter your delivery landmark or address.';
    return '';
  };

  const buildOrderPayload = (paymentMethod, paymentStatus, paymentRef = null) => ({
    order_code: generateOrderCode(),
    order_type: orderType,
    customer_name: form.name.trim(),
    customer_phone: form.phone.trim(),
    customer_email: form.email.trim() || null,
    delivery_city: form.city.trim(),
    delivery_address: form.address.trim(),
    notes: form.notes.trim(),
    items: items.map((it) => ({
      id: it.id,
      slug: it.slug,
      name: it.name,
      category: it.category,
      mode: it.mode,
      size: it.size,
      sizeBreakdown: it.sizeBreakdown || null,
      qty: it.qty,
      unit_price: it.unit_price,
      line_total: it.qty * it.unit_price,
      image_url: it.image_url,
    })),
    subtotal,
    coupon_code: appliedCoupon?.code || '',
    discount_amount: discountAmount,
    delivery_fee: deliveryFee,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    payment_status: paymentStatus,
    payment_reference: paymentRef,
    fulfillment_status: 'new',
  });

  const handleWhatsAppCheckout = async () => {
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSubmitting(true);
    const payload = buildOrderPayload('whatsapp', 'pending');
    await saveOrderToSupabase(payload);
    setSubmitting(false);
    setCompletedOrder(payload);
    setStep('done');
    onClearBag();
    const waUrl = buildOrderWhatsAppUrl(settings, payload);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handlePaystackCheckout = () => {
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    const orderCode = generateOrderCode();
    launchPaystackCheckout({
      publicKey: settings?.paystack_public_key,
      email: form.email || 'orders@muabbys.com',
      amountGHS: totalAmount,
      reference: orderCode,
      metadata: {
        customer_name: form.name,
        customer_phone: form.phone,
        order_type: orderType,
      },
      onSuccess: async (tx) => {
        setSubmitting(true);
        const payload = {
          ...buildOrderPayload('paystack', 'paid', tx?.reference || orderCode),
          order_code: orderCode,
        };
        await saveOrderToSupabase(payload);
        setSubmitting(false);
        setCompletedOrder(payload);
        setStep('done');
        onClearBag();
      },
      onCancel: () => {
        setError('Payment window was closed. You can try Paystack again or complete via WhatsApp.');
      },
      onError: (msg) => {
        setError(msg);
      },
    });
  };

  const handleClose = () => {
    if (step === 'done') {
      setStep('bag');
      setCompletedOrder(null);
    }
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex justify-end"
        onClick={(e) => {
          if (e.target === e.currentTarget) handleClose();
        }}
      >
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white w-full max-w-md h-full flex flex-col border-l border-slate-200 shadow-2xl"
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {step === 'checkout' && (
                <button
                  onClick={() => {
                    setStep('bag');
                    setError('');
                  }}
                  className="p-1 text-slate-500 hover:text-slate-900"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div>
                <h3 className="font-editorial text-xl font-bold text-slate-950 leading-none">
                  {step === 'bag'
                    ? `Your Bag (${totalPairs} ${totalPairs === 1 ? 'pair' : 'pairs'})`
                    : step === 'checkout'
                    ? 'Delivery & Payment'
                    : 'Order Received'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {step === 'bag'
                    ? 'Retail single pairs & wholesale packs combined cleanly'
                    : step === 'checkout'
                    ? 'Pay via Paystack MoMo/Card or confirm on WhatsApp'
                    : 'Keep your order code for tracking'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close bag"
              className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* STEP 1: BAG REVIEW */}
          {step === 'bag' && (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6">
                    <ShoppingBag className="w-10 h-10 text-slate-300 mb-3" />
                    <p className="font-editorial text-2xl text-slate-800">Your bag is empty</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Add single pairs or build a wholesale pack to get started.
                    </p>
                    <button
                      onClick={handleClose}
                      className="mt-5 px-5 py-2.5 bg-[#2B9FD9] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      Continue Browsing
                    </button>
                  </div>
                ) : (
                  items.map((item, idx) => (
                    <div key={item.key} className="flex gap-3 p-3 border border-slate-200 bg-white">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-20 h-20 object-cover bg-[#F7FAFC] border border-slate-100 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-slate-900 leading-snug line-clamp-2">
                            {item.name}
                          </h4>
                          <button
                            onClick={() => onRemoveItem(idx)}
                            aria-label="Remove item"
                            className="text-slate-400 hover:text-rose-600 shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {item.mode === 'wholesale'
                            ? `Wholesale Pack · ${item.sizeBreakdown || 'Mixed EU 40–45'}`
                            : `Retail · Size EU ${item.size}`}
                        </div>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-slate-200 text-xs">
                            <button
                              onClick={() => onUpdateQty(idx, -1)}
                              className="px-2 py-0.5 text-slate-600 hover:bg-slate-50"
                            >
                              −
                            </button>
                            <span className="px-2.5 py-0.5 font-semibold text-slate-900">{item.qty}</span>
                            <button
                              onClick={() => onUpdateQty(idx, 1)}
                              className="px-2 py-0.5 text-slate-600 hover:bg-slate-50"
                            >
                              +
                            </button>
                          </div>
                          <span className="text-xs font-bold text-[#0C4A6E]">
                            GHS {item.qty * item.unit_price}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {items.length > 0 && (
                <div className="p-4 border-t border-slate-200 bg-[#F7FAFC] space-y-3">
                  {/* Interactive Ghana Region Delivery Estimator */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#0C4A6E]">
                        <MapPin className="w-3.5 h-3.5 text-[#0B2E52]" />
                        Delivery Region
                      </span>
                      <span className="text-slate-500 font-medium">{selectedRegion.eta}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {regions.map((r) => {
                        const active = regionId === r.id;
                        const effectiveFee = r.fee === 0 || subtotal >= freeThreshold ? 0 : r.fee;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleSelectRegion(r)}
                            className={`p-2 border text-left transition-colors cursor-pointer ${
                              r.id === 'pickup' ? 'col-span-2 flex items-center justify-between' : ''
                            } ${
                              active
                                ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0C4A6E] font-semibold'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                            }`}
                          >
                            <div className="truncate">{r.shortLabel}</div>
                            <div className="text-[11px] opacity-85">
                              {effectiveFee === 0 ? 'Free' : `GHS ${effectiveFee}`}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Promo / Discount Code Input */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center gap-1.5">
                      <div className="relative flex-1">
                        <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          placeholder="Promo code (e.g. MUABBY10)"
                          className="w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-slate-200 uppercase focus:outline-none focus:border-[#2B9FD9]"
                        />
                      </div>
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setPromoInput('');
                            setPromoMsg('');
                          }}
                          className="px-3 py-2 text-[11px] font-bold border border-slate-300 bg-white text-slate-600 cursor-pointer"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={promoChecking || !promoInput.trim()}
                          onClick={handleApplyPromo}
                          className="px-3.5 py-2 bg-[#0B2E52] hover:bg-[#071E36] disabled:opacity-40 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
                        >
                          {promoChecking ? '...' : 'Apply'}
                        </button>
                      )}
                    </div>
                    {promoMsg && (
                      <div
                        className={`text-[11px] font-semibold ${
                          appliedCoupon ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {promoMsg}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-xs pt-1">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span>
                      <span>GHS {subtotal}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-semibold">
                        <span>Promo ({appliedCoupon.code})</span>
                        <span>− GHS {discountAmount}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Delivery</span>
                      <span>{deliveryFee === 0 ? 'Free' : `GHS ${deliveryFee}`}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-slate-950 pt-1.5 border-t border-slate-200">
                      <span>Total</span>
                      <span className="text-[#0C4A6E]">GHS {totalAmount}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setStep('checkout')}
                    className="w-full py-3.5 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Proceed to Delivery &amp; Payment
                  </button>
                </div>
              )}
            </>
          )}

          {/* STEP 2: DELIVERY & DUAL CHECKOUT */}
          {step === 'checkout' && (
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {error}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Kwame Boateng"
                    className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone / WhatsApp Number *</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="e.g. 024 123 4567"
                    className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">City / Region *</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Kumasi, Accra..."
                      className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email (for receipt)</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Delivery Address / Landmark *</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Area, street name, or nearest landmark"
                    className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Order Notes (Optional)</label>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Preferred delivery time or wholesale shop name..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                  />
                </div>
              </div>

              <div className="p-3.5 bg-[#EEF8FD] border border-sky-100 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0C4A6E]">
                  Order Total ({totalPairs} pairs)
                </span>
                <span className="text-lg font-bold text-[#0C4A6E]">GHS {totalAmount}</span>
              </div>

              {/* Dual Payment CTAs */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePaystackCheckout}
                  className="w-full py-3.5 bg-[#2B9FD9] hover:bg-[#1B86BC] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay Now (Paystack MoMo / Card)</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleWhatsAppCheckout}
                  className="w-full py-3.5 bg-[#EF232A] hover:bg-[#D1171E] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{submitting ? 'Saving Order...' : 'Confirm Order via WhatsApp'}</span>
                </button>

                {/* Accepted Ghana Payment Badges */}
                <div className="pt-2 flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold">
                  <span className="px-2 py-0.5 bg-[#FFCC00] text-slate-950 rounded-xs">MTN MoMo</span>
                  <span className="px-2 py-0.5 bg-[#E60000] text-white rounded-xs">Telecel Cash</span>
                  <span className="px-2 py-0.5 bg-[#0055A5] text-white rounded-xs">AT Money</span>
                  <span className="px-2 py-0.5 bg-slate-900 text-white rounded-xs">Visa / Mastercard</span>
                  <span className="px-2 py-0.5 bg-[#EEF8FD] text-[#0C4A6E] border border-sky-200 rounded-xs">Paystack Secured</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: ORDER CONFIRMATION */}
          {step === 'done' && completedOrder && (
            <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-3" />
              <h4 className="font-editorial text-3xl text-slate-950">Thank you, {completedOrder.customer_name}</h4>
              <p className="text-xs text-slate-600 mt-2 max-w-xs leading-relaxed">
                Your order has been logged with Muabby's Collection. Save your order code below to track status anytime.
              </p>

              <div className="mt-5 w-full bg-[#EEF8FD] border border-sky-200 p-4">
                <div className="text-[11px] uppercase tracking-widest text-slate-500">Order Code</div>
                <div className="text-xl font-bold tracking-wider text-[#0C4A6E] mt-0.5">
                  {completedOrder.order_code}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  Total: <strong>GHS {completedOrder.total_amount}</strong> ·{' '}
                  {completedOrder.payment_status === 'paid' ? 'Paid via Paystack' : 'WhatsApp Confirmation'}
                </div>
              </div>

              <a
                href={buildOrderWhatsAppUrl(settings, completedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full py-3 bg-[#0B2E52] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open Order in WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() =>
                  openPrintableProforma({
                    title:
                      completedOrder.payment_status === 'paid'
                        ? 'OFFICIAL PAYMENT RECEIPT'
                        : 'OFFICIAL ORDER PROFORMA',
                    docCode: completedOrder.order_code,
                    settings,
                    customer: {
                      name: completedOrder.customer_name,
                      phone: completedOrder.customer_phone,
                      city: completedOrder.delivery_city,
                      address: completedOrder.delivery_address,
                    },
                    items: completedOrder.items || [],
                    subtotal: completedOrder.subtotal,
                    deliveryFee: completedOrder.delivery_fee,
                    totalAmount: completedOrder.total_amount,
                    notes: completedOrder.notes,
                    paymentNote:
                      completedOrder.payment_status === 'paid'
                        ? `Paid via Paystack (Ref: ${completedOrder.payment_reference || completedOrder.order_code}).`
                        : 'Order logged for WhatsApp / Mobile Money confirmation.',
                  })
                }
                className="mt-2.5 w-full py-2.5 border border-[#0B2E52] text-[#0B2E52] hover:bg-[#EEF8FD] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4 text-[#2B9FD9]" />
                <span>Print / Save Official Invoice (PDF)</span>
              </button>

              <button
                onClick={handleClose}
                className="mt-3 text-xs font-semibold text-slate-600 hover:text-slate-950 underline"
              >
                Return to Storefront
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
