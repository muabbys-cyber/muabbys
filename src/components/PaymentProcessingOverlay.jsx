import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock } from 'lucide-react';

const STATUS_MESSAGES = [
  "Packing your Muabby's order...",
  'Connecting safely to Paystack Ghana...',
  'Confirming your details...',
  'Please wait — do not close this screen...',
];

/**
 * Full-Screen Locked Branded Payment & Order Processing Overlay for Muabby's Collection
 * Uses the Muabby's Crest inside counter-rotating Navy, Sky Blue & Yellow rings.
 * Completely disables all clicks/taps/scrolling until payment or order finishes.
 */
export default function PaymentProcessingOverlay({ open, title, subtitle }) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    if (!open) {
      setMsgIdx(0);
      return undefined;
    }
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const timer = setInterval(() => {
      setMsgIdx((i) => (i + 1) % STATUS_MESSAGES.length);
    }, 2200);

    return () => {
      clearInterval(timer);
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          data-lenis-prevent
          aria-live="assertive"
          aria-busy="true"
          role="alertdialog"
          className="fixed inset-0 z-[240] bg-[#071E36]/75 flex items-center justify-center p-5 select-none touch-none"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-sm bg-white border border-slate-200 border-t-4 border-t-[#FFD400] p-7 sm:p-8 text-center shadow-2xl space-y-5"
          >
            {/* Animated Muabby's Crest + Dual Counter-Rotating Navy & Sky Blue Rings */}
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-[3px] border-slate-100 border-t-[#0B2E52] border-r-[#2B9FD9]"
              />
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-2.5 rounded-full border-[2.5px] border-slate-100 border-b-[#FFD400] border-l-[#EF232A]"
              />
              <motion.img
                src="/brand/muabbys-crest.webp"
                alt="Muabby's Collection"
                animate={{ scale: [1, 1.07, 1] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-16 h-16 object-contain relative z-10"
              />
            </div>

            <div className="space-y-1.5">
              <p className="font-editorial text-xl sm:text-2xl font-bold text-[#0B2E52]">
                {title || 'Processing Your Order'}
              </p>
              <motion.p
                key={subtitle || msgIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="text-xs sm:text-[13px] font-medium text-[#2B9FD9] min-h-[20px]"
              >
                {subtitle || STATUS_MESSAGES[msgIdx]}
              </motion.p>
            </div>

            {/* Animated Bouncing Brand Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-1">
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: d * 0.18 }}
                  className={`w-2 h-2 rounded-full ${
                    d === 0 ? 'bg-[#0B2E52]' : d === 1 ? 'bg-[#2B9FD9]' : 'bg-[#FFD400]'
                  }`}
                />
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[10.5px] font-semibold text-slate-500">
              <Lock className="w-3 h-3 text-[#0B2E52]" />
              <span>Screen locked safely until completed</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
