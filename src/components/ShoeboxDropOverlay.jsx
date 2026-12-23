import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { boutiqueAudio } from '../lib/boutiqueAudio';

/**
 * Flying Footwear-into-Muabby's-Shoebox Animation
 * Launches the exact footwear image in a smooth arc into a Light Blue & White Muabby's Luxury Shoebox
 * with Warm Orange ribbon tab and tactile spring catch bounce.
 */
export default function ShoeboxDropOverlay({ dropEvent, onFinish }) {
  const [caught, setCaught] = useState(false);

  useEffect(() => {
    if (!dropEvent) return undefined;
    setCaught(false);
    boutiqueAudio.playShoeboxLaunch();
    const catchTimer = setTimeout(() => {
      setCaught(true);
      boutiqueAudio.playShoeboxCatch();
    }, 520);
    const doneTimer = setTimeout(() => onFinish?.(), 1380);
    return () => {
      clearTimeout(catchTimer);
      clearTimeout(doneTimer);
    };
  }, [dropEvent, onFinish]);

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  const boxWidth = vw < 640 ? 220 : 276;
  const boxHeight = Math.round(boxWidth * 0.56);
  const boxBottom = 22;
  const boxCenterX = vw / 2;
  const boxMouthY = vh - boxBottom - boxHeight * 0.85;
  const boxInsideY = vh - boxBottom - boxHeight * 0.32;

  const startX = dropEvent?.startRect
    ? dropEvent.startRect.left + dropEvent.startRect.width / 2
    : vw * 0.5;
  const startY = dropEvent?.startRect
    ? dropEvent.startRect.top + dropEvent.startRect.height / 2
    : vh * 0.42;
  const startSize = dropEvent?.startRect
    ? Math.min(185, Math.max(96, dropEvent.startRect.width * 0.72))
    : 136;

  return (
    <AnimatePresence>
      {dropEvent && (
        <div
          key={dropEvent.id}
          aria-hidden="true"
          className="fixed inset-0 z-[95] pointer-events-none overflow-hidden"
        >
          {/* Crisp Light-Blue & White Editorial Burst Ring at Origin */}
          <motion.div
            initial={{ opacity: 0.85, scale: 0.3 }}
            animate={{ opacity: 0, scale: 2.1 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            style={{ left: startX - 60, top: startY - 60, width: 120, height: 120 }}
            className="fixed rounded-full border-2 border-[#2B9FD9] bg-[#EEF8FD]/40"
          />

          {/* LAYER 1 (BACK): Open Shoebox Interior & Angled Lid */}
          <motion.div
            initial={{ y: boxHeight + 90, opacity: 0, scale: 0.9 }}
            animate={
              caught
                ? { y: [0, 10, -2, 0], scaleX: [1, 1.05, 0.985, 1], scaleY: [1, 0.94, 1.02, 1], opacity: 1 }
                : { y: 0, opacity: 1, scale: 1 }
            }
            exit={{ y: boxHeight + 90, opacity: 0, transition: { duration: 0.36, ease: [0.4, 0, 1, 1] } }}
            transition={
              caught ? { duration: 0.4, ease: 'easeOut' } : { type: 'spring', stiffness: 320, damping: 24 }
            }
            style={{
              width: boxWidth,
              height: boxHeight + 36,
              bottom: boxBottom,
              left: '50%',
              marginLeft: -boxWidth / 2,
              zIndex: 1,
            }}
            className="fixed"
          >
            {/* Open Back Lid */}
            <div
              className="mx-auto w-[92%] h-10 bg-[#0C4A6E] border border-[#2B9FD9] rounded-t-sm shadow-md"
              style={{ transform: 'perspective(300px) rotateX(28deg)', transformOrigin: 'bottom center' }}
            />
            {/* Box Inner Well */}
            <div className="w-full h-[calc(100%-34px)] bg-[#DDF2FC] border-x-2 border-b-2 border-[#2B9FD9] shadow-2xl" />
          </motion.div>

          {/* LAYER 2 (MIDDLE): Flying Footwear Pair */}
          <motion.div
            initial={{
              x: startX - startSize / 2,
              y: startY - startSize / 2,
              width: startSize,
              height: startSize,
              scale: 1,
              rotate: -6,
              opacity: 1,
            }}
            animate={{
              x: [
                startX - startSize / 2,
                (startX + boxCenterX) / 2 - startSize / 2,
                boxCenterX - startSize / 2,
                boxCenterX - startSize / 2,
              ],
              y: [
                startY - startSize / 2,
                Math.min(startY, boxMouthY) - 110,
                boxMouthY - startSize * 0.45,
                boxInsideY - startSize * 0.25,
              ],
              scale: [1, 0.94, 0.66, 0.45],
              rotate: [-6, 8, -2, 0],
              opacity: [1, 1, 1, 0],
            }}
            transition={{ duration: 0.64, times: [0, 0.35, 0.72, 1], ease: [0.22, 0.85, 0.36, 1] }}
            className="fixed top-0 left-0 flex items-center justify-center"
            style={{ zIndex: 2 }}
          >
            <img
              src={dropEvent.image}
              alt=""
              className="w-full h-full object-contain drop-shadow-[0_14px_24px_rgba(12,74,110,0.3)] rounded"
            />
          </motion.div>

          {/* LAYER 3 (FRONT): Crisp White & Light-Blue Branded Muabby's Shoebox Front */}
          <motion.div
            initial={{ y: boxHeight + 90, opacity: 0, scale: 0.9 }}
            animate={
              caught
                ? { y: [0, 10, -2, 0], scaleX: [1, 1.05, 0.985, 1], scaleY: [1, 0.94, 1.02, 1], opacity: 1 }
                : { y: 0, opacity: 1, scale: 1 }
            }
            exit={{ y: boxHeight + 90, opacity: 0, transition: { duration: 0.36, ease: [0.4, 0, 1, 1] } }}
            transition={
              caught ? { duration: 0.4, ease: 'easeOut' } : { type: 'spring', stiffness: 320, damping: 24 }
            }
            style={{
              width: boxWidth,
              height: boxHeight,
              bottom: boxBottom,
              left: '50%',
              marginLeft: -boxWidth / 2,
              zIndex: 3,
            }}
            className="fixed bg-white border-2 border-[#2B9FD9] shadow-[0_24px_50px_rgba(12,74,110,0.28)] flex flex-col justify-between overflow-hidden"
          >
            {/* Top Light-Blue Rim Band */}
            <div className="h-5 bg-[#2B9FD9] flex items-center justify-center">
              <div className="w-12 h-1.5 rounded-full bg-[#0B2E52]" />
            </div>

            {/* Center Brand Crest */}
            <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
              <div className="flex items-center gap-2">
                <img
                  src="/brand/muabbys-logo.webp"
                  alt=""
                  className="w-7 h-7 rounded object-cover border border-slate-200"
                />
                <span className="font-editorial text-lg font-bold tracking-[0.16em] text-[#0C4A6E] uppercase">
                  MUABBY'S
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#0B2E52] mt-1">
                {caught ? 'Packed in Your Bag ✓' : 'Packing Footwear...'}
              </span>
            </div>

            <div className="h-1.5 bg-[#0C4A6E]" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
