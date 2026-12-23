import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function MobileBagBar({ count, subtotal, onOpenBag }) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-3 inset-x-3 z-40 md:hidden"
        >
          <button
            onClick={onOpenBag}
            className="w-full bg-[#0C4A6E] text-white px-4 py-3.5 shadow-2xl border border-[#2B9FD9]/40 flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#0B2E52] text-white text-xs font-bold inline-flex items-center justify-center">
                {count}
              </span>
              <div className="text-left">
                <div className="text-xs font-bold leading-none">
                  View Shoebox Bag · GHS {subtotal}
                </div>
                <div className="text-[10px] text-sky-200 mt-0.5">
                  Paystack MoMo or WhatsApp Checkout
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#DDF2FC]">
              <ShoppingBag className="w-3.5 h-3.5" />
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
