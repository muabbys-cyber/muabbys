import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useInView } from 'framer-motion';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[60] pointer-events-none bg-[#FFD400]"
    />
  );
}

/**
 * Observes the unclipped outer container ref with useInView so the inner
 * y-translated heading NEVER gets stuck hidden at y: 100% in Chromium/Lenis.
 */
export function MaskedHeading({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  return (
    <div ref={ref} className="overflow-hidden">
      <motion.div
        initial={{ y: '100%', opacity: 0 }}
        animate={inView ? { y: '0%', opacity: 1 } : { y: '100%', opacity: 0 }}
        transition={{ duration: 0.68, delay, ease: EDITORIAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function DrawSkyRule({ className = '', accent = false, delay = 0.05 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  return (
    <div ref={ref} className={`w-full ${className}`}>
      <motion.div
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.8, delay, ease: EDITORIAL_EASE }}
        className={`origin-left h-[1px] w-full ${
          accent
            ? 'bg-[#FFD400]'
            : 'bg-gradient-to-r from-[#2B9FD9] via-slate-200 to-transparent'
        }`}
      />
    </div>
  );
}

export function EditorialRise({ children, className = '', delay = 0, y = 24 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.01 });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.65, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Directional scroll fly-in (up / left / right) using Chrome+Lenis-safe useInView.
 */
export function ScrollFlyIn({ children, className = '', direction = 'up', delay = 0, distance = 26 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.08 });

  const initialOffset =
    direction === 'left'
      ? { x: -distance, y: 0 }
      : direction === 'right'
      ? { x: distance, y: 0 }
      : { x: 0, y: distance };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, ...initialOffset }}
      animate={inView ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, ...initialOffset }}
      transition={{ duration: 0.6, delay, ease: EDITORIAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
