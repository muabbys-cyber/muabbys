import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BrandCurtainPreloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1150);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          onClick={() => setVisible(false)}
          initial={{ y: 0 }}
          exit={{ y: '-100%', transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] } }}
          className="fixed inset-0 z-[140] bg-white flex flex-col items-center justify-center cursor-pointer select-none overflow-hidden border-b-2 border-[#2B9FD9]"
        >
          {/* Crisp subtle architectural light-blue frame lines */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-0 left-0 right-0 h-1 origin-left bg-[#2B9FD9]"
          />
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-0 left-0 right-0 h-1 origin-right bg-[#FFD400]"
          />

          <motion.img
            src="/brand/muabbys-logo-full.webp"
            alt="Muabby's Collection"
            initial={{ scale: 0.88, opacity: 0, y: 12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="w-52 md:w-64 h-auto object-contain relative z-10"
          />

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-center relative z-10"
          >
            <div className="flex items-center justify-center gap-2.5">
              <span className="w-7 h-[2px] bg-[#FFD400]" />
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#0B2E52] font-bold">
                WHOLESALE &amp; RETAIL FOOTWEAR HOUSE
              </p>
              <span className="w-7 h-[2px] bg-[#FFD400]" />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
