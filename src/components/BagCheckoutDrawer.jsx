import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Trash2,
  CreditCard,
  MessageCircle,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  MapPin,
  Printer,
  Tag,
  Smartphone,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import {
  generateOrderCode,
  saveOrderToSupabase,
  validatePromoCode,
  verifyPaystackOrder,
  initiateDirectMomoCharge,
  submitMomoChargeOtp,
  checkMomoChargeStatus,
} from '../lib/supabase';
import { buildOrderWhatsAppUrl } from '../lib/whatsapp';
import { launchPaystackCheckout } from '../lib/paystack';
import { getGhanaDeliveryRegions } from '../lib/deliveryRegions';
import { openPrintableProforma } from '../lib/proforma';
import { friendlyErrorMessage, reportDevError } from '../lib/errorMonitor';
import {
  trackPixelInitiateCheckout,
  trackPixelOrderCompleted,
} from '../lib/metaPixel';
import PaymentProcessingOverlay from './PaymentProcessingOverlay';
import WhatsAppLogo from './WhatsAppLogo';

const MOMO_PROVIDERS = [
  {
    id: 'mtn',
    label: 'MTN MoMo',
    logo: '/icons/payments/mtn.jpg',
    activeClass: 'bg-[#FFD400] text-[#0B2E52] border-[#0B2E52]',
  },
  {
    id: 'vod',
    label: 'Telecel Cash',
    logo: '/icons/payments/telecel.jpg',
    activeClass: 'bg-white text-[#EF232A] border-[#EF232A]',
  },
  {
    id: 'atl',
    label: 'AT Money',
    logo: '/icons/payments/airtel.webp',
    activeClass: 'bg-white text-[#0B2E52] border-[#2B9FD9]',
  },
];

function detectGhanaMomoProvider(phone) {
  const digits = String(phone || '').replace(/[^\d]/g, '');
  const local = digits.startsWith('233') ? '0' + digits.slice(3) : digits;
  const prefix = local.slice(0, 3);
  if (['024', '054', '055', '059', '053', '025'].includes(prefix)) return 'mtn';
  if (['020', '050'].includes(prefix)) return 'vod';
  if (['027', '057', '026', '056'].includes(prefix)) return 'atl';
  return null;
}

const CUSTOMER_PROFILE_STORAGE_KEY = 'muabbys_customer_profile_v1';

function readSavedCustomerProfile() {
  try {
    const raw = localStorage.getItem(CUSTOMER_PROFILE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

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
  const [form, setForm] = useState(() => {
    const saved = readSavedCustomerProfile();
    return {
      name: saved?.name || '',
      phone: saved?.phone || '',
      email: saved?.email || '',
      city: saved?.city || 'Kumasi',
      address: saved?.address || '',
      notes: '',
    };
  });
  const [payMode, setPayMode] = useState('momo'); // 'momo' | 'card'
  const [momoProvider, setMomoProvider] = useState(() => {
    const saved = readSavedCustomerProfile();
    return (saved?.phone && detectGhanaMomoProvider(saved.phone)) || 'mtn';
  });
  const [momoPending, setMomoPending] = useState(null);
  const [momoOtp, setMomoOtp] = useState('');
  const [momoChecking, setMomoChecking] = useState(false);
  const [momoSecondsLeft, setMomoSecondsLeft] = useState(180);

  const [submitting, setSubmitting] = useState(false);
  const [verifyingText, setVerifyingText] = useState('');
  const [processingState, setProcessingState] = useState(null);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [promoMsg, setPromoMsg] = useState('');
  const [promoChecking, setPromoChecking] = useState(false);

  useEffect(() => {
    if (completedOrder) {
      trackPixelOrderCompleted(completedOrder);
    }
  }, [completedOrder]);

  // Remember customer name, phone & delivery location on this device for 1-tap repeat checkout
  useEffect(() => {
    try {
      if (!form.name && !form.phone && !form.address && !form.email) return;
      localStorage.setItem(
        CUSTOMER_PROFILE_STORAGE_KEY,
        JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          city: form.city,
          address: form.address,
        })
      );
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [form.name, form.phone, form.email, form.city, form.address]);

  // Auto-poll Mobile Money status every 3.5s while buyer approves PIN on their phone
  useEffect(() => {
    if (!momoPending || momoPending.chargeStatus === 'send_otp') return;
    let active = true;

    const pollInterval = setInterval(async () => {
      const res = await checkMomoChargeStatus(momoPending.reference);
      if (!active) return;
      if (res?.paid) {
        clearInterval(pollInterval);
        setCompletedOrder({
          ...momoPending.orderPayload,
          payment_status: 'paid',
          payment_reference: momoPending.reference,
          verified: true,
          channelLabel: `${momoPending.providerLabel} (Direct Prompt)`,
        });
        setMomoPending(null);
        setMomoOtp('');
        setAppliedCoupon(null);
        setPromoInput('');
        setStep('done');
        onClearBag();
      } else if (res?.status === 'failed') {
        clearInterval(pollInterval);
        setMomoPending(null);
        setError(res.message || 'Mobile Money payment was declined or cancelled. Please try again.');
      }
    }, 3500);

    const timerInterval = setInterval(() => {
      setMomoSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);

    return () => {
      active = false;
      clearInterval(pollInterval);
      clearInterval(timerInterval);
    };
  }, [momoPending, onClearBag]);

  if (!open) return null;

  const regions = getGhanaDeliveryRegions(settings);
  const selectedRegion = regions.find((r) => r.id === regionId) || regions[0];

  const handleSelectRegion = (r) => {
    setRegionId(r.id);
    setForm((prev) => ({ ...prev, city: r.cityDefault }));
  };

  const handlePhoneChange = (val) => {
    setForm((prev) => ({ ...prev, phone: val }));
    const detected = detectGhanaMomoProvider(val);
    if (detected) setMomoProvider(detected);
  };

  const subtotal = items.reduce((s, it) => s + it.qty * it.unit_price, 0);
  const totalPairs = items.reduce((s, it) => s + it.qty, 0);
  const discountAmount = appliedCoupon
    ? appliedCoupon.discount_type === 'percent'
      ? Math.round(subtotal * (Number(appliedCoupon.discount_value || 0) / 100))
      : Math.min(subtotal, Number(appliedCoupon.discount_value || 0))
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  // Customers pay ONLY for footwear online; rider / parcel delivery fee is paid directly on delivery (Shop Pickup is Free)
  const deliveryFee = 0;
  const totalAmount = discountedSubtotal;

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
    if (!form.phone.trim() || form.phone.replace(/[^\d]/g, '').length < 9) {
      return 'Please enter a valid 10-digit Ghana phone / WhatsApp number.';
    }
    if (!form.city.trim()) return 'Please enter your city or town.';
    if (!form.address.trim()) return 'Please enter your delivery landmark or address.';
    return '';
  };

  const buildOrderPayload = (paymentMethod, paymentStatus, paymentRef = null, forcedCode = null) => ({
    order_code: forcedCode || generateOrderCode(),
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
      is_preorder: Boolean(it.is_preorder),
      preorder_eta: it.preorder_eta || '',
    })),
    subtotal,
    coupon_code: appliedCoupon?.code || '',
    discount_amount: discountAmount,
    delivery_fee: deliveryFee,
    total_amount: totalAmount,
    payment_method: paymentMethod,
    payment_status: paymentStatus,
    payment_reference: paymentRef,
    fulfillment_status: paymentStatus === 'paid' ? 'confirmed' : 'new',
  });

  const handleWhatsAppCheckout = async () => {
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSubmitting(true);
    setProcessingState({
      title: 'Placing Your Order',
      subtitle: 'Saving your order & opening WhatsApp...',
    });
    try {
      const payload = buildOrderPayload('whatsapp', 'pending');
      const saveRes = await saveOrderToSupabase(payload);
      if (!saveRes?.ok) {
        reportDevError('checkout.whatsappSave', saveRes?.error || 'Order save failed', {
          order_code: payload.order_code,
        });
      }
      setCompletedOrder({ ...payload, verified: false, channelLabel: 'WhatsApp Confirmation' });
      setStep('done');
      onClearBag();
      const waUrl = buildOrderWhatsAppUrl(settings, payload);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch (e) {
      reportDevError('checkout.whatsapp', e);
      setError(
        friendlyErrorMessage(
          e,
          'We had a brief hiccup saving your order. Please try again or tap WhatsApp directly.'
        )
      );
    } finally {
      setSubmitting(false);
      setProcessingState(null);
    }
  };

  const launchCardOrPopupCheckout = async (channels = ['mobile_money', 'card', 'bank']) => {
    const orderCode = generateOrderCode();
    const paystackRef = `${orderCode}-${Date.now().toString(36).toUpperCase()}`;
    const cleanPhone = form.phone.replace(/[^\d]/g, '');
    const paystackEmail =
      form.email.trim() && form.email.includes('@')
        ? form.email.trim()
        : `order.${cleanPhone || 'guest'}@muabbys.com`;

    const orderPayload = buildOrderPayload('paystack', 'pending', paystackRef, orderCode);

    setProcessingState({
      title: 'Opening Secure Checkout',
      subtitle: 'Saving your order & connecting safely to Paystack Ghana...',
    });

    // Pre-save the full pending order (customer name, phone, address, items) before launching
    // Paystack so webhook confirmation always finds the complete order even if the browser closes.
    await saveOrderToSupabase(orderPayload, { notify: false });

    await launchPaystackCheckout({
      publicKey: settings?.paystack_public_key,
      email: paystackEmail,
      amountGHS: totalAmount,
      reference: paystackRef,
      channels,
      metadata: {
        order_code: orderCode,
        custom_fields: [
          { display_name: 'Customer Name', variable_name: 'customer_name', value: orderPayload.customer_name },
          { display_name: 'Phone', variable_name: 'customer_phone', value: orderPayload.customer_phone },
          { display_name: 'Order Type', variable_name: 'order_type', value: orderType },
        ],
      },
      onReady: () => {
        // Release our lock overlay right as the Paystack window opens so shopper can pay
        setProcessingState(null);
      },
      onSuccess: async (tx) => {
        const confirmedRef = tx?.reference || paystackRef;
        setSubmitting(true);
        setVerifyingText('Verifying payment securely with Paystack...');
        setProcessingState({
          title: 'Confirming Your Payment',
          subtitle: 'Verifying securely with Paystack — please do not close...',
        });
        try {
          const res = await verifyPaystackOrder({
            reference: confirmedRef,
            orderCode,
            orderPayload,
          });
          setVerifyingText('');
          setSubmitting(false);
          setProcessingState(null);

          if (!res?.ok) {
            reportDevError('checkout.verifyPaystack', res?.error || 'Verification failed', {
              reference: confirmedRef,
              orderCode,
            });
            setError(
              friendlyErrorMessage(
                res?.error,
                'Your payment is still being confirmed. Please message us on WhatsApp with reference ' +
                  confirmedRef +
                  ' and we will sort it out right away.'
              )
            );
            return;
          }

          setCompletedOrder({
            ...orderPayload,
            payment_status: res.verified ? 'paid' : 'pending',
            payment_reference: confirmedRef,
            verified: Boolean(res.verified),
            pendingSecretKey: Boolean(res.pendingSecretKey),
            channelLabel: res.verified
              ? `Paid via Paystack (${res.channel || 'MoMo / Card'})`
              : 'Paystack Order Received',
          });
          setAppliedCoupon(null);
          setPromoInput('');
          setStep('done');
          onClearBag();
        } catch (e) {
          reportDevError('checkout.verifyPaystack.catch', e, { reference: confirmedRef, orderCode });
          setVerifyingText('');
          setSubmitting(false);
          setProcessingState(null);
          setError(
            'Your payment went through, but the network blinked while confirming. Please message us on WhatsApp with reference ' +
              confirmedRef +
              '.'
          );
        }
      },
      onCancel: () => {
        setSubmitting(false);
        setProcessingState(null);
        setError('Payment window was closed. You can try again or confirm via WhatsApp.');
      },
      onError: (msg) => {
        reportDevError('checkout.paystackInit', msg, { orderCode });
        setSubmitting(false);
        setProcessingState(null);
        setError(
          friendlyErrorMessage(
            msg,
            'Could not open Paystack right now. Please try again or confirm your order via WhatsApp.'
          )
        );
      },
    });
  };

  const handlePaystackCardCheckout = async () => {
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSubmitting(true);
    await launchCardOrPopupCheckout(['card', 'bank', 'mobile_money']);
  };

  const handleDirectMomoCheckout = async () => {
    const err = validateForm();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setSubmitting(true);
    setVerifyingText('Sending Mobile Money prompt to your phone...');
    setProcessingState({
      title: 'Sending MoMo Prompt',
      subtitle: 'Keep your phone nearby for your Mobile Money PIN prompt...',
    });

    const orderCode = generateOrderCode();
    const paystackRef = `${orderCode}-${Date.now().toString(36).toUpperCase()}`;
    const orderPayload = buildOrderPayload('paystack', 'pending', paystackRef, orderCode);

    const res = await initiateDirectMomoCharge({
      phone: form.phone.trim(),
      provider: momoProvider,
      orderCode,
      reference: paystackRef,
      orderPayload,
    });

    setVerifyingText('');

    if (res?.fallbackToPopup) {
      await launchCardOrPopupCheckout(['mobile_money', 'card', 'bank']);
      return;
    }

    if (!res?.ok) {
      reportDevError('checkout.directMomo', res?.error || 'Direct MoMo failed', {
        provider: momoProvider,
        orderCode,
      });
      setSubmitting(false);
      setProcessingState(null);
      setError(
        friendlyErrorMessage(
          res?.error,
          'Could not send the MoMo prompt right now. Check your number & network, or tap Card / WhatsApp.'
        )
      );
      return;
    }

    const providerLabel =
      MOMO_PROVIDERS.find((p) => p.id === momoProvider)?.label || 'Mobile Money';

    if (res.paid) {
      setSubmitting(false);
      setProcessingState(null);
      setCompletedOrder({
        ...orderPayload,
        payment_status: 'paid',
        payment_reference: res.reference || paystackRef,
        verified: true,
        channelLabel: `${providerLabel} (Direct Prompt)`,
      });
      setAppliedCoupon(null);
      setPromoInput('');
      setStep('done');
      onClearBag();
      return;
    }

    setSubmitting(false);
    setProcessingState(null);
    setMomoSecondsLeft(180);
    setMomoPending({
      orderCode,
      reference: res.reference || paystackRef,
      providerLabel,
      chargeStatus: res.chargeStatus || 'pay_offline',
      displayText:
        res.displayText ||
        `Check your ${providerLabel} phone now and enter your MoMo PIN to confirm GHS ${totalAmount.toLocaleString()}.`,
      orderPayload,
    });
  };

  const handleSubmitMomoOtp = async (e) => {
    e.preventDefault();
    if (!momoPending || !momoOtp.trim()) return;
    setError('');
    setMomoChecking(true);
    setProcessingState({
      title: 'Verifying Code',
      subtitle: 'Checking your Mobile Money verification code...',
    });
    const res = await submitMomoChargeOtp({
      reference: momoPending.reference,
      otp: momoOtp.trim(),
    });
    setMomoChecking(false);
    setProcessingState(null);
    if (!res?.ok) {
      setError(friendlyErrorMessage(res?.error, 'Invalid or expired code. Please check the SMS and try again.'));
      return;
    }
    if (res.paid) {
      setCompletedOrder({
        ...momoPending.orderPayload,
        payment_status: 'paid',
        payment_reference: momoPending.reference,
        verified: true,
        channelLabel: `${momoPending.providerLabel} (Direct Prompt)`,
      });
      setMomoPending(null);
      setMomoOtp('');
      setAppliedCoupon(null);
      setPromoInput('');
      setStep('done');
      onClearBag();
    } else {
      setMomoPending((prev) => ({
        ...prev,
        chargeStatus: res.chargeStatus || 'pay_offline',
        displayText: res.displayText || 'Code accepted! Now enter your Mobile Money PIN on your phone.',
      }));
    }
  };

  const handleManualCheckMomo = async () => {
    if (!momoPending) return;
    setMomoChecking(true);
    const res = await checkMomoChargeStatus(momoPending.reference);
    setMomoChecking(false);
    if (res?.paid) {
      setCompletedOrder({
        ...momoPending.orderPayload,
        payment_status: 'paid',
        payment_reference: momoPending.reference,
        verified: true,
        channelLabel: `${momoPending.providerLabel} (Direct Prompt)`,
      });
      setMomoPending(null);
      setMomoOtp('');
      setAppliedCoupon(null);
      setPromoInput('');
      setStep('done');
      onClearBag();
    } else if (res?.status === 'failed') {
      setMomoPending(null);
      setError(res.message || 'Mobile Money payment was declined or cancelled.');
    }
  };

  const handleClose = () => {
    if (submitting || processingState) return;
    if (step === 'done') {
      setStep('bag');
      setCompletedOrder(null);
    }
    setMomoPending(null);
    setError('');
    setVerifyingText('');
    onClose();
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <>
    <PaymentProcessingOverlay
      open={Boolean(processingState)}
      title={processingState?.title}
      subtitle={processingState?.subtitle}
    />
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
              {step === 'checkout' && !momoPending && (
                <button
                  onClick={() => {
                    setStep('bag');
                    setError('');
                  }}
                  className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div>
                <h3 className="font-editorial text-xl font-bold text-[#0B2E52] leading-none">
                  {step === 'bag'
                    ? `Your Bag (${totalPairs} ${totalPairs === 1 ? 'pair' : 'pairs'})`
                    : step === 'checkout'
                    ? 'Delivery & Secure Payment'
                    : 'Order Confirmed'}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {step === 'bag'
                    ? 'Retail single pairs & wholesale packs combined cleanly'
                    : step === 'checkout'
                    ? 'Direct Ghana MoMo prompt, Paystack Card, or WhatsApp'
                    : 'Keep your order code for live tracking'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              aria-label="Close bag"
              className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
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
                    <p className="font-editorial text-2xl text-[#0B2E52]">Your bag is empty</p>
                    <p className="text-xs text-slate-500 mt-1">
                      Add single pairs or build a wholesale pack to get started.
                    </p>
                    <button
                      onClick={handleClose}
                      className="mt-5 px-5 py-2.5 bg-[#2B9FD9] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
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
                            className="text-slate-400 hover:text-rose-600 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-1">
                          {item.mode === 'wholesale'
                            ? `Wholesale Pack · ${item.sizeBreakdown || 'Mixed Sizes 40–45'}`
                            : `Retail · Size ${item.size}`}
                        </div>
                        {item.is_preorder && (
                          <div className="mt-1 inline-block px-1.5 py-0.5 bg-[#FEFCE8] border border-[#FFD400] text-[#0B2E52] text-[10px] font-bold">
                            PRE-ORDER · {item.preorder_eta || 'Ready in 5–7 days'}
                          </div>
                        )}
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center border border-slate-200 text-xs">
                            <button
                              onClick={() => onUpdateQty(idx, -1)}
                              className="px-2 py-0.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              −
                            </button>
                            <span className="px-2.5 py-0.5 font-semibold text-slate-900">{item.qty}</span>
                            <button
                              onClick={() => onUpdateQty(idx, 1)}
                              className="px-2 py-0.5 text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                          <span className="text-xs font-bold text-[#0B2E52]">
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
                      <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-[#0B2E52]">
                        <MapPin className="w-3.5 h-3.5 text-[#2B9FD9]" />
                        Delivery Region
                      </span>
                      <span className="text-slate-500 font-medium">{selectedRegion.eta}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                      {regions.map((r) => {
                        const active = regionId === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => handleSelectRegion(r)}
                            className={`p-2 border text-left transition-colors cursor-pointer ${
                              r.id === 'pickup' ? 'col-span-2 flex items-center justify-between' : ''
                            } ${
                              active
                                ? 'border-[#2B9FD9] bg-[#EEF8FD] text-[#0B2E52] font-semibold'
                                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-400'
                            }`}
                          >
                            <div className="truncate">{r.shortLabel}</div>
                            <div className="text-[10px] opacity-85 truncate">
                              {r.feeLabel}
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
                    <div className="flex justify-between text-slate-600 gap-2">
                      <span>Delivery Fee</span>
                      <span className="text-right font-medium text-[#0B2E52]">{selectedRegion.feeLabel}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold text-[#0B2E52] pt-1.5 border-t border-slate-200">
                      <span>Footwear Total</span>
                      <span>GHS {totalAmount.toLocaleString()}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      trackPixelInitiateCheckout(items, totalAmount);
                      setStep('checkout');
                    }}
                    className="w-full py-3.5 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-semibold uppercase tracking-[0.14em] transition-all active:scale-[0.98] cursor-pointer"
                  >
                    Proceed to Delivery &amp; Payment
                  </button>
                </div>
              )}
            </>
          )}

          {/* STEP 2: DELIVERY & HARDENED PAYSTACK / DIRECT MOMO CHECKOUT */}
          {step === 'checkout' && (
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {error}
                </div>
              )}

              {/* LIVE MOMO APPROVAL WAITING PANEL */}
              {momoPending ? (
                <div className="bg-[#EEF8FD] border-2 border-[#2B9FD9] p-4 space-y-3.5 text-center">
                  <div className="w-11 h-11 mx-auto bg-[#0B2E52] text-[#FFD400] flex items-center justify-center">
                    <Smartphone className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-[#2B9FD9]">
                      {momoPending.providerLabel} Prompt Sent
                    </div>
                    <h4 className="font-editorial text-2xl font-bold text-[#0B2E52] mt-0.5">
                      Approve GHS {totalAmount.toLocaleString()} on Your Phone
                    </h4>
                    <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                      {momoPending.displayText}
                    </p>
                  </div>

                  {momoPending.chargeStatus === 'send_otp' ? (
                    <form onSubmit={handleSubmitMomoOtp} className="space-y-2.5 text-left">
                      <label className="block text-xs font-bold text-[#0B2E52]">
                        Enter SMS Verification Code (OTP)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={momoOtp}
                        onChange={(e) => setMomoOtp(e.target.value)}
                        placeholder="e.g. 123456"
                        className="w-full px-3 py-2.5 text-sm font-bold tracking-widest bg-white border border-slate-300 text-center"
                      />
                      <button
                        type="submit"
                        disabled={momoChecking}
                        className="w-full py-3 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        {momoChecking ? 'Verifying Code...' : 'Submit Verification Code'}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="text-xs font-semibold text-[#0B2E52] bg-white border border-sky-200 py-2 px-3">
                        Waiting for your Mobile Money PIN approval... ({formatTimer(momoSecondsLeft)})
                      </div>
                      <button
                        type="button"
                        disabled={momoChecking}
                        onClick={handleManualCheckMomo}
                        className="w-full py-2.5 bg-[#0B2E52] hover:bg-[#071E36] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${momoChecking ? 'animate-spin' : ''}`} />
                        <span>{momoChecking ? 'Checking...' : 'I Have Approved — Check Status'}</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setMomoPending(null);
                      setError('');
                    }}
                    className="text-xs font-semibold text-slate-600 hover:text-[#0B2E52] underline cursor-pointer"
                  >
                    Cancel &amp; choose another payment method
                  </button>
                </div>
              ) : (
                <>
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
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Phone / Mobile Money Number *
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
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
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Optional)</label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="Optional — not required"
                          className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Delivery Address / Landmark *
                      </label>
                      <input
                        type="text"
                        value={form.address}
                        onChange={(e) => setForm({ ...form, address: e.target.value })}
                        placeholder="Area, street name, or nearest landmark"
                        className="w-full px-3 py-2.5 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Order Notes (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Preferred delivery time or wholesale shop name..."
                        className="w-full px-3 py-2 text-xs border border-slate-300 focus:outline-none focus:border-[#2B9FD9]"
                      />
                    </div>
                  </div>

                  {/* Order Total Bar */}
                  <div className="p-3.5 bg-[#EEF8FD] border border-sky-200 border-l-4 border-l-[#FFD400] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#0B2E52]">
                      Order Total ({totalPairs} pairs)
                    </span>
                    <span className="text-lg font-bold text-[#0B2E52]">
                      GHS {totalAmount.toLocaleString()}
                    </span>
                  </div>

                  {/* Payment Mode Tabs: Direct MoMo vs Card/Bank */}
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-1.5 bg-[#F7FAFC] p-1 border border-slate-200">
                      <button
                        type="button"
                        onClick={() => setPayMode('momo')}
                        className={`py-2 text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          payMode === 'momo'
                            ? 'bg-[#0B2E52] text-white'
                            : 'text-slate-600 hover:text-[#0B2E52]'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5 text-[#FFD400]" />
                        <span>Mobile Money</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPayMode('card')}
                        className={`py-2 text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          payMode === 'card'
                            ? 'bg-[#0B2E52] text-white'
                            : 'text-slate-600 hover:text-[#0B2E52]'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5 text-[#2B9FD9]" />
                        <span>Card / Bank</span>
                      </button>
                    </div>

                    {payMode === 'momo' ? (
                      <div className="space-y-2.5 p-3 bg-[#F7FAFC] border border-slate-200">
                        <div className="text-[11px] font-bold text-[#0B2E52]">
                          Select Mobile Money Network (Auto-detected from number)
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {MOMO_PROVIDERS.map((p) => {
                            const active = momoProvider === p.id;
                            return (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setMomoProvider(p.id)}
                                className={`p-2 border text-center flex flex-col items-center gap-1 cursor-pointer transition-all ${
                                  active
                                    ? `${p.activeClass} font-bold shadow-xs`
                                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                                }`}
                              >
                                <img
                                  src={p.logo}
                                  alt={p.label}
                                  className="w-7 h-7 object-contain rounded-xs bg-white"
                                />
                                <span className="text-[10px] leading-tight">{p.label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handleDirectMomoCheckout}
                          className="w-full py-3.5 bg-[#2B9FD9] hover:bg-[#1B86BC] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <Smartphone className="w-4 h-4" />
                          <span>
                            {verifyingText ||
                              (submitting
                                ? 'Processing...'
                                : `Pay GHS ${totalAmount.toLocaleString()} via MoMo Prompt`)}
                          </span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5 p-3 bg-[#F7FAFC] border border-slate-200">
                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span className="font-semibold text-[#0B2E52]">Visa · Mastercard · Ghana Bank</span>
                          <img
                            src="/icons/payments/card.png"
                            alt="Visa and Mastercard"
                            className="h-6 object-contain"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={submitting}
                          onClick={handlePaystackCardCheckout}
                          className="w-full py-3.5 bg-[#2B9FD9] hover:bg-[#1B86BC] disabled:opacity-50 text-white text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>
                            {verifyingText ||
                              (submitting
                                ? 'Verifying...'
                                : `Pay GHS ${totalAmount.toLocaleString()} with Paystack`)}
                          </span>
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleWhatsAppCheckout}
                      className="w-full py-3.5 bg-[#EF232A] hover:bg-[#D1171E] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <WhatsAppLogo className="w-4 h-4" />
                      <span>{submitting ? 'Saving Order...' : 'Confirm Order via WhatsApp'}</span>
                    </button>

                    <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Safe &amp; secure Paystack payment</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 3: ORDER CONFIRMATION */}
          {step === 'done' && completedOrder && (
            <div className="flex-1 overflow-y-auto p-6 flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-3" />
              <h4 className="font-editorial text-3xl text-[#0B2E52]">
                Thank you, {completedOrder.customer_name}
              </h4>
              <p className="text-xs text-slate-600 mt-2 max-w-xs leading-relaxed">
                Your order has been logged with Muabby's Collection. Save your order code below to track status anytime.
              </p>

              <div className="mt-5 w-full bg-[#EEF8FD] border border-sky-200 border-t-4 border-t-[#FFD400] p-4">
                <div className="text-[11px] uppercase tracking-widest text-slate-500">Order Code</div>
                <div className="text-xl font-bold tracking-wider text-[#0B2E52] mt-0.5">
                  {completedOrder.order_code}
                </div>
                <div className="text-xs text-slate-700 mt-1.5">
                  Total: <strong>GHS {Number(completedOrder.total_amount).toLocaleString()}</strong> ·{' '}
                  {completedOrder.channelLabel ||
                    (completedOrder.payment_status === 'paid' ? 'Paid via Paystack' : 'WhatsApp Confirmation')}
                </div>
                {completedOrder.verified && (
                  <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Payment Confirmed</span>
                  </div>
                )}
              </div>

              <a
                href={buildOrderWhatsAppUrl(settings, completedOrder)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 w-full py-3 bg-[#0B2E52] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
              >
                <WhatsAppLogo className="w-4 h-4" />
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
                    discountAmount: completedOrder.discount_amount || 0,
                    deliveryFee: completedOrder.delivery_fee,
                    totalAmount: completedOrder.total_amount,
                    notes: completedOrder.notes,
                    paymentNote:
                      completedOrder.payment_status === 'paid'
                        ? `PAID IN FULL via Paystack (Ref: ${completedOrder.payment_reference || completedOrder.order_code}).`
                        : 'Order logged for WhatsApp / Mobile Money confirmation.',
                  })
                }
                className="mt-2.5 w-full py-2.5 border border-[#0B2E52] text-[#0B2E52] hover:bg-[#EEF8FD] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Printer className="w-4 h-4 text-[#2B9FD9]" />
                <span>Print / Save Receipt (PDF)</span>
              </button>

              <button
                onClick={handleClose}
                className="mt-3 text-xs font-semibold text-slate-600 hover:text-slate-950 underline cursor-pointer"
              >
                Return to Storefront
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
    </>
  );
}
