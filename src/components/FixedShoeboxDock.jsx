import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { boutiqueAudio } from '../lib/boutiqueAudio';

const TRANSPARENT_FLIGHT_MAP = {
  '/products/slippers/slipper-17-royal-blue-white-cross.webp': '/products/cutouts/blue-white-slipper.webp',
  '/products/slippers/slipper-26-navy-blue-trident-cross.webp': '/products/cutouts/navy-trident-slipper.webp',
  '/products/slippers/slipper-13-white-quilted-crest-slide.webp': '/products/cutouts/white-quilted-slipper.webp',
  '/products/slippers/slipper-08-green-suede-cross-white-sole.webp': '/products/cutouts/green-suede-slipper.webp',
  '/products/slippers/slipper-30-black-h-cutout-white-sole.webp': '/products/cutouts/black-h-slipper.webp',
  '/products/shoes/shoe-11-orange-croc-horsebit-chunky-loafer.webp': '/products/cutouts/orange-croc-loafer.webp',
  '/products/half-shoes/half-shoe-03-black-glossy-horsebit.webp': '/products/cutouts/black-horsebit-half.webp',
  '/products/half-shoes/half-shoe-05-black-double-monk-crest.webp': '/products/cutouts/black-monk-half.webp',
  '/products/half-shoes/half-shoe-07-black-velvet-tiger-horsebit.webp': '/products/cutouts/tiger-velvet-half.webp',
  '/products/sandals/sandal-03-brown-monogram-buckle-bag-set.webp': '/products/cutouts/brown-sandal-set.webp',
};

/**
 * Computes a smooth quadratic Bézier arc + anticipation pluck + vertical drop-in
 * so the shoe physically lifts off the shelf, cruises smoothly, and tucks DOWN
 * BEHIND the shoebox front wall (true 3-layer occlusion!).
 */
function buildFlightKeyframes(startX, startY, mouthX, mouthY, insideY, size) {
  const liftY = startY - 36;
  const ctrlX = startX + (mouthX - startX) * 0.56;
  const ctrlY = Math.min(startY, mouthY) - Math.max(125, Math.abs(mouthX - startX) * 0.24);

  const xs = [];
  const ys = [];
  const scales = [];
  const rotates = [];
  const opacities = [];
  const times = [];

  // Phase 1: Anticipation pluck straight up off the shelf (t: 0 -> 0.14)
  xs.push(startX - size / 2);
  ys.push(startY - size / 2);
  scales.push(1);
  rotates.push(-3);
  opacities.push(1);
  times.push(0);

  xs.push(startX - size / 2);
  ys.push(liftY - size / 2);
  scales.push(1.1);
  rotates.push(-9);
  opacities.push(1);
  times.push(0.14);

  // Phase 2: Smooth quadratic Bézier parabolic arc to just above the open shoebox mouth (t: 0.14 -> 0.74)
  const arcSteps = 10;
  for (let i = 1; i <= arcSteps; i++) {
    const u = i / arcSteps;
    const inv = 1 - u;
    const bx = inv * inv * startX + 2 * inv * u * ctrlX + u * u * mouthX;
    const by = inv * inv * liftY + 2 * inv * u * ctrlY + u * u * (mouthY - 26);

    xs.push(bx - size / 2);
    ys.push(by - size / 2);
    scales.push(1.1 - u * 0.42); // smoothly shrinks as it approaches box scale
    rotates.push(-9 + Math.sin(u * Math.PI) * 18 + u * 9); // natural banking tilt
    opacities.push(1);
    times.push(0.14 + u * 0.6);
  }

  // Phase 3: Clean vertical tuck-in DOWN INSIDE the open shoebox (behind the white front face!) (t: 0.74 -> 1.0)
  xs.push(mouthX - size / 2);
  ys.push(mouthY - size * 0.42);
  scales.push(0.62);
  rotates.push(2);
  opacities.push(1);
  times.push(0.84);

  xs.push(mouthX - size / 2);
  ys.push(insideY - size * 0.35);
  scales.push(0.48);
  rotates.push(0);
  opacities.push(0);
  times.push(1);

  return { xs, ys, scales, rotates, opacities, times };
}

/**
 * Fixed 3D Opening-Lid Muabby's Collection Luxury Shoebox Dock
 * True 3-Layer Depth Architecture:
 * - Back Layer (z-[72]): Dark interior tray + Hinged 3D Light-Blue Lid
 * - Middle Layer (z-[76]): Parabolic Flying Shoe dropping cleanly INSIDE the box
 * - Front Layer (z-[80]): Crisp White Branded Shoebox Front Wall + Orange Counter Badge
 */
export default function FixedShoeboxDock({ items = [], count = 0, subtotal = 0, dropEvent, onFinishDrop, onOpenBag, hidden = false }) {
  const boxRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [catching, setCatching] = useState(false);
  const [lidWideOpen, setLidWideOpen] = useState(false);
  const [targetRect, setTargetRect] = useState(null);
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
    vh: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const onResize = () => setViewport({ vw: window.innerWidth, vh: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!dropEvent) return undefined;
    const rect = boxRef.current?.getBoundingClientRect();
    setTargetRect(rect || null);
    setLidWideOpen(true);
    setCatching(false);
    boutiqueAudio.playShoeboxLaunch();

    const catchTimer = setTimeout(() => {
      setCatching(true);
      boutiqueAudio.playShoeboxCatch();
    }, 640);

    const closeLidTimer = setTimeout(() => {
      setLidWideOpen(false);
    }, 1020);

    const doneTimer = setTimeout(() => {
      setCatching(false);
      onFinishDrop?.();
    }, 1400);

    return () => {
      clearTimeout(catchTimer);
      clearTimeout(closeLidTimer);
      clearTimeout(doneTimer);
    };
  }, [dropEvent, onFinishDrop]);

  const { vw, vh } = viewport;
  const isMobile = vw < 640;

  const boxWidth = isMobile ? 138 : 196;
  const boxRight = isMobile ? 12 : 24;
  const boxBottom = isMobile ? 14 : 24;
  const boxBottomCss = isMobile ? 'calc(14px + env(safe-area-inset-bottom, 0px))' : '24px';

  const startX = dropEvent?.startRect
    ? dropEvent.startRect.left + dropEvent.startRect.width / 2
    : vw * 0.45;
  const startY = dropEvent?.startRect
    ? dropEvent.startRect.top + dropEvent.startRect.height / 2
    : vh * 0.44;
  const startSize = dropEvent?.startRect
    ? Math.min(132, Math.max(82, dropEvent.startRect.width * 0.68))
    : 108;

  const mouthX = targetRect ? targetRect.left + targetRect.width / 2 : vw - boxRight - boxWidth / 2;
  const mouthY = targetRect ? targetRect.top + 16 : vh - boxBottom - 84;
  const insideY = targetRect ? targetRect.top + 56 : vh - boxBottom - 44;

  const flight = useMemo(() => {
    if (!dropEvent) return null;
    return buildFlightKeyframes(startX, startY, mouthX, mouthY, insideY, startSize);
  }, [dropEvent, startX, startY, mouthX, mouthY, insideY, startSize]);

  const flightCutout = dropEvent?.image ? TRANSPARENT_FLIGHT_MAP[dropEvent.image] : null;
  const isLidOpen = lidWideOpen || hovered;
  const recentThumbs = items.slice(-3);

  const catchMotion = catching
    ? { y: [0, 7, -2.5, 0], scaleX: [1, 1.055, 0.985, 1], scaleY: [1, 0.92, 1.025, 1] }
    : { y: 0, scaleX: 1, scaleY: 1 };

  if (hidden) return null;

  return (
    <>
      {/* LAYER 1 (BACK · z-[42]): Open Interior Tray + Hinged 3D Light-Blue Lid */}
      <div
        style={{ bottom: boxBottomCss, perspective: '700px' }}
        className="fixed right-3 sm:right-6 w-[138px] sm:w-[196px] z-[42] pointer-events-none select-none"
      >
        <motion.div animate={catchMotion} transition={{ duration: 0.42, ease: 'easeOut' }} className="relative">
          {/* Open Inner Box Cavity + Peeking Packed Miniatures */}
          <div className="relative h-7 sm:h-9 mx-1.5 bg-gradient-to-b from-[#08344F] to-[#0C4A6E] border-x border-t border-[#2B9FD9] overflow-hidden flex items-end justify-center gap-1 px-1.5 pb-1">
            {/* Subtle Crisp Tissue Paper Lining */}
            <div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-b from-white/20 to-transparent" />
            {recentThumbs.length > 0 ? (
              recentThumbs.map((it, idx) => (
                <motion.img
                  key={it.key || idx}
                  src={it.image_url}
                  alt=""
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: isLidOpen ? 0 : 12, opacity: isLidOpen ? 1 : 0.35 }}
                  transition={{ duration: 0.25, delay: idx * 0.04 }}
                  className="w-5 h-5 sm:w-7 sm:h-7 object-cover bg-white border border-white/85 shadow-xs relative z-10"
                />
              ))
            ) : (
              <span className="text-[8px] sm:text-[9px] uppercase tracking-widest text-sky-200/75 pb-0.5 sm:pb-1">Empty Box</span>
            )}
          </div>

          {/* Hinged 3D Light-Blue Shoebox Lid (Swings Physically Back to Receive Flying Shoes!) */}
          <motion.div
            animate={{
              rotateX: lidWideOpen ? 128 : hovered ? 68 : 0,
              y: lidWideOpen ? -4 : hovered ? -2 : 0,
            }}
            transition={{ type: 'spring', stiffness: 270, damping: 21 }}
            style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
            className="absolute top-0 left-0 right-0 h-6 sm:h-8 bg-gradient-to-b from-[#3BB1EA] to-[#2B9FD9] border border-[#1B86BC] shadow-md flex flex-col items-center justify-center"
          >
            {/* Pure Yellow Satin Ribbon Pull-Tab */}
            <div className="w-9 sm:w-11 h-1 sm:h-1.5 rounded-full bg-[#FFD400] shadow-xs" />
          </motion.div>

          {/* Invisible spacer matching front wall height so back & front stay locked pixel-for-pixel */}
          <div className="h-[48px] sm:h-[60px]" />
        </motion.div>
      </div>

      {/* LAYER 2 (MIDDLE · z-[44]): Parabolic Flying Footwear Tucking Down Behind the Front Face */}
      <AnimatePresence>
        {dropEvent && flight && (
          <div key={dropEvent.id} aria-hidden="true" className="fixed inset-0 z-[44] pointer-events-none overflow-hidden">
            {/* Crisp Origin Lift Ring */}
            <motion.div
              initial={{ opacity: 0.8, scale: 0.3 }}
              animate={{ opacity: 0, scale: 2.1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              style={{ left: startX - 44, top: startY - 44, width: 88, height: 88 }}
              className="fixed rounded-full border-2 border-[#2B9FD9] bg-[#EEF8FD]/30"
            />

            {/* Soft Ground Shadow Following Flight Arc */}
            <motion.div
              initial={{ x: startX - 28, y: startY + 26, opacity: 0.28, scale: 0.9 }}
              animate={{
                x: [startX - 28, (startX + mouthX) * 0.52 - 28, mouthX - 28],
                y: [startY + 26, Math.max(startY, mouthY) + 34, mouthY + 14],
                opacity: [0.28, 0.14, 0],
                scale: [0.9, 0.65, 0.35],
              }}
              transition={{ duration: 0.68, ease: 'easeInOut' }}
              className="fixed top-0 left-0 w-14 h-3 rounded-full bg-slate-950 blur-md"
            />

            {/* Actual Shoe Flying on Smooth 13-Point Quadratic Bézier Arc Into Open Box */}
            <motion.div
              initial={{
                x: flight.xs[0],
                y: flight.ys[0],
                scale: flight.scales[0],
                rotate: flight.rotates[0],
                opacity: 1,
              }}
              animate={{
                x: flight.xs,
                y: flight.ys,
                scale: flight.scales,
                rotate: flight.rotates,
                opacity: flight.opacities,
              }}
              transition={{
                duration: 0.78,
                times: flight.times,
                ease: 'linear',
              }}
              style={{ width: startSize, height: startSize }}
              className={`fixed top-0 left-0 flex items-center justify-center ${
                flightCutout
                  ? ''
                  : 'bg-white p-1 border border-[#2B9FD9] shadow-[0_18px_36px_rgba(12,74,110,0.3)]'
              }`}
            >
              <img
                src={flightCutout || dropEvent.image}
                alt=""
                className={`w-full h-full ${
                  flightCutout
                    ? 'object-contain drop-shadow-[0_18px_22px_rgba(12,74,110,0.34)]'
                    : 'object-cover'
                }`}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LAYER 3 (FRONT · z-[46]): Interactive Branded Muabby's Shoebox Front Wall */}
      <div
        style={{ bottom: boxBottomCss }}
        className="fixed right-3 sm:right-6 w-[138px] sm:w-[196px] z-[46]"
      >
        <motion.button
          ref={boxRef}
          type="button"
          onClick={onOpenBag}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          aria-label={`Open Muabby's Shoebox Bag (${count} pairs)`}
          animate={catchMotion}
          transition={{ duration: 0.42, ease: 'easeOut' }}
          className="group relative w-full text-left cursor-pointer focus:outline-none select-none pt-5 sm:pt-7"
        >
          {/* Floating Live Red Pair Count Badge */}
          <motion.span
            key={count}
            initial={{ scale: 1.4 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
            className="absolute top-2 sm:top-3 -right-2 sm:-right-2.5 z-40 min-w-[22px] sm:min-w-[26px] h-[22px] sm:h-[26px] px-1 sm:px-1.5 rounded-full bg-[#EF232A] text-white text-[11px] sm:text-xs font-bold shadow-lg border-2 border-white inline-flex items-center justify-center"
          >
            {count}
          </motion.span>

          {/* Crisp "Packed ✓" Ribbon Toast Right Above Box */}
          <AnimatePresence>
            {catching && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: -12 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.3 }}
                className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#0C4A6E] text-white text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 shadow-md border border-[#2B9FD9]"
              >
                Packed in Box ✓
              </motion.div>
            )}
          </AnimatePresence>

          {/* Crisp White Branded Shoebox Front Face */}
          <div className="relative bg-white border-2 border-[#2B9FD9] shadow-[0_14px_34px_rgba(12,74,110,0.24)] group-hover:shadow-[0_18px_42px_rgba(12,74,110,0.34)] transition-shadow overflow-hidden">
            {/* Subtle top inner-lip crease */}
            <div className="h-[2px] w-full bg-[#DDF2FC]" />
            <div className="px-2 py-1.5 sm:px-3 sm:py-2 flex items-center gap-2 sm:gap-2.5">
              <img
                src="/brand/muabbys-crest.webp"
                alt="Muabby's"
                className="w-7 h-7 sm:w-10 sm:h-10 object-contain shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="font-editorial text-xs sm:text-sm font-bold tracking-[0.1em] sm:tracking-[0.12em] text-[#0C4A6E] uppercase leading-none">
                  SHOEBOX
                </div>
                <div className="text-[10px] sm:text-[11px] font-bold text-[#0B2E52] mt-0.5 sm:mt-1 truncate">
                  {count > 0 ? `GHS ${subtotal.toLocaleString()}` : 'Open Bag'}
                </div>
              </div>
            </div>
            <div className="h-1 sm:h-1.5 bg-[#0C4A6E] flex">
              <div className="w-1/3 bg-[#2B9FD9]" />
              <div className="w-1/3 bg-[#EF232A]" />
              <div className="w-1/3 bg-[#FFD400]" />
            </div>
          </div>
        </motion.button>
      </div>
    </>
  );
}
