import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  useAnimationFrame,
} from 'framer-motion';

const PHRASES = [
  "MUABBY'S COLLECTION",
  'HANDCRAFTED SLIPPERS',
  'SHARP LOAFERS & SHOES',
  'BACKLESS HALF SHOES',
  'ROYAL GHANAIAN AHENEMA',
  'WHOLESALE FROM 6 PAIRS',
  'NATIONWIDE DELIVERY',
];

function wrap(min, max, v) {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
}

export default function KineticFootwearRibbon() {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1400], [0, 4.0], { clamp: false });

  const directionRef = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = directionRef.current * -1.2 * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) directionRef.current = -1;
    else if (vf > 0) directionRef.current = 1;
    moveBy += directionRef.current * moveBy * Math.min(3.2, Math.abs(vf));
    baseX.set(baseX.get() + moveBy);
  });

  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  return (
    <div
      aria-hidden="true"
      className="w-full bg-[#0C4A6E] text-white border-y border-[#2B9FD9]/40 py-3.5 overflow-hidden select-none"
    >
      <motion.div style={{ x }} className="flex whitespace-nowrap will-change-transform">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center flex-shrink-0">
            {PHRASES.map((phrase, idx) => (
              <span key={`${dup}-${phrase}`} className="inline-flex items-center">
                <span className="font-editorial text-[13px] sm:text-[15px] tracking-[0.26em] font-semibold px-6 sm:px-9">
                  {phrase}
                </span>
                <span className="w-2 h-2 rotate-45 inline-block bg-[#FFD400]" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
