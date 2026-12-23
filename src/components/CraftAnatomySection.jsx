import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { EDITORIAL_EASE } from './EditorialReveal';
import { boutiqueAudio } from '../lib/boutiqueAudio';

function AnimatedStatTile({ value, suffix = '', label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    const duration = 1000;
    const start = performance.now();
    let rafId = 0;

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(value * eased));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <div
      ref={ref}
      className="bg-[#E6F5FD] border border-[#B3DFFA] px-3.5 py-3 sm:px-5 sm:py-3.5 flex items-center justify-between gap-2"
    >
      <div className="font-editorial text-xl sm:text-2xl font-bold text-[#0B2E52] leading-none">
        {display}
        <span className="text-[#EF232A]">{suffix}</span>
      </div>
      <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] text-[#0B2E52] text-right leading-tight">
        {label}
      </div>
    </div>
  );
}

export default function CraftAnatomySection({
  products = [],
  settings,
  onSelectRetail,
  onSelectWholesale,
}) {
  const personalBanner =
    settings?.site_content?.banners?.personal_wear_image || '/brand/banner-personal-wear.webp';
  const wholesaleBanner =
    settings?.site_content?.banners?.wholesale_stock_image || '/brand/banner-wholesale-stock.webp';

  return (
    <section id="craft" className="bg-[#F7FAFC] border-y border-slate-200 py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* DUAL SPLIT HD CAMPAIGN POSTERS (Exact 4:3 Full-Frame Display — Zero Cropped Typography) */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
          {/* LEFT POSTER: PERSONAL WEAR (RETAIL) */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EDITORIAL_EASE }}
            onClick={() => {
              boutiqueAudio.playShelfPickup();
              onSelectRetail?.();
            }}
            className="group text-left bg-white border border-slate-200 hover:border-[#2B9FD9] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B2E52]">
              <img
                src={personalBanner}
                alt="Muabby's Collection — Single Pairs Personal Wear"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="w-full bg-[#2B9FD9] group-hover:bg-[#1B86BC] text-white px-3 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 transition-colors">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] truncate">
                Shop Single Pairs
              </span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.button>

          {/* RIGHT POSTER: WHOLESALE STOCK */}
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EDITORIAL_EASE }}
            onClick={() => {
              boutiqueAudio.playShelfPickup();
              onSelectWholesale?.();
            }}
            className="group text-left bg-white border border-slate-200 hover:border-[#EF232A] shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B2E52]">
              <img
                src={wholesaleBanner}
                alt="Muabby's Collection — From 6 Pairs Wholesale Stock"
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="w-full bg-[#EF232A] group-hover:bg-[#D1171E] text-white px-3 sm:px-5 py-2.5 sm:py-3.5 flex items-center justify-between gap-2 transition-colors">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] truncate">
                Build Wholesale Carton
              </span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.button>
        </div>

        {/* Sleek 4-Tile Animated Stats Bar Below the Dual Posters */}
        <div className="mt-3 sm:mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
          <AnimatedStatTile value={Math.max(72, products.length)} suffix="+" label="Footwear Styles" />
          <AnimatedStatTile value={6} suffix="+" label="Pairs Wholesale" />
          <AnimatedStatTile value={16} suffix="" label="Ghana Regions" />
          <AnimatedStatTile value={100} suffix="%" label="Checked Clean" />
        </div>
      </div>
    </section>
  );
}
