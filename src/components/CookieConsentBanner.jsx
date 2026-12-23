import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';

const STORAGE_KEY = 'muabbys_cookie_consent_v1';

export default function CookieConsentBanner({ onNavigate, forceOpen = false, onCloseForce }) {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsAllowed, setAnalyticsAllowed] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        const t = setTimeout(() => setVisible(true), 900);
        return () => clearTimeout(t);
      }
      const parsed = JSON.parse(saved);
      if (typeof parsed?.analytics === 'boolean') setAnalyticsAllowed(parsed.analytics);
    } catch {
      const t = setTimeout(() => setVisible(true), 900);
      return () => clearTimeout(t);
    }
    return undefined;
  }, []);

  const isOpen = visible || forceOpen;

  const saveChoice = (analytics) => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          essential: true,
          analytics: Boolean(analytics),
          savedAt: new Date().toISOString(),
        })
      );
    } catch {
      // ignore storage quota error
    }
    setAnalyticsAllowed(Boolean(analytics));
    setVisible(false);
    setShowCustomize(false);
    onCloseForce?.();
  };

  const openPolicy = (path) => {
    setVisible(false);
    onCloseForce?.();
    onNavigate?.(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          role="dialog"
          aria-label="Cookie Preferences"
          initial={{ y: '110%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '110%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-0 inset-x-0 w-full z-[65] bg-[#0B2E52] text-white border-t-4 border-[#FFD400] shadow-[0_-12px_36px_rgba(7,30,54,0.38)]"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              {/* Left: Message & Policy Links */}
              <div className="flex items-start gap-3 max-w-3xl">
                <div className="w-9 h-9 bg-[#FFD400] text-[#0B2E52] flex items-center justify-center shrink-0 mt-0.5">
                  <Cookie className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white">
                      Your Privacy &amp; Cookies on Muabby’s Collection
                    </h3>
                    {forceOpen && (
                      <button
                        type="button"
                        onClick={() => {
                          setVisible(false);
                          onCloseForce?.();
                        }}
                        aria-label="Close cookie settings"
                        className="ml-auto lg:hidden p-1 text-sky-200 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] sm:text-xs text-sky-100/90 leading-relaxed">
                    We use essential cookies to keep your Shoebox bag, saved pairs, and size choices working smoothly, plus optional cookies to improve how our shop loads. Read our{' '}
                    <button
                      type="button"
                      onClick={() => openPolicy('/privacy')}
                      className="text-[#FFD400] hover:underline font-semibold cursor-pointer"
                    >
                      Privacy Policy
                    </button>
                    ,{' '}
                    <button
                      type="button"
                      onClick={() => openPolicy('/terms')}
                      className="text-[#FFD400] hover:underline font-semibold cursor-pointer"
                    >
                      Terms of Service
                    </button>
                    , and{' '}
                    <button
                      type="button"
                      onClick={() => openPolicy('/delivery')}
                      className="text-[#FFD400] hover:underline font-semibold cursor-pointer"
                    >
                      Delivery Policy
                    </button>
                    .
                  </p>
                </div>
              </div>

              {/* Right: Clean Solid Material Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCustomize((v) => !v)}
                  className="px-3 py-2.5 border border-white/25 hover:border-white text-sky-100 hover:text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{showCustomize ? 'Hide Options' : 'Customize'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => saveChoice(false)}
                  className="px-3.5 py-2.5 bg-white/12 hover:bg-white/20 border border-white/30 text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={() => saveChoice(true)}
                  className="px-5 py-2.5 bg-[#FFD400] hover:bg-[#f2c900] text-[#0B2E52] text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Accept All</span>
                </button>
              </div>
            </div>

            {/* Expandable Preferences Panel */}
            <AnimatePresence>
              {showCustomize && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.24 }}
                  className="overflow-hidden"
                >
                  <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-white/8 border border-white/15 flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-white">Essential Shop Cookies</div>
                        <p className="text-[11px] text-sky-100/80 mt-0.5">
                          Required for your shopping bag, saved rack, promo codes, and checkout to work.
                        </p>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[10px] font-bold uppercase shrink-0">
                        Always On
                      </span>
                    </div>

                    <div className="p-3 bg-white/8 border border-white/15 flex items-start justify-between gap-3">
                      <div>
                        <div className="font-bold text-white">Shop Experience &amp; Insights</div>
                        <p className="text-[11px] text-sky-100/80 mt-0.5">
                          Helps us see which footwear styles and sizes customers look for most.
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={analyticsAllowed}
                          onChange={(e) => setAnalyticsAllowed(e.target.checked)}
                          className="w-4 h-4 accent-[#FFD400]"
                        />
                        <span className="text-[11px] font-bold text-[#FFD400]">
                          {analyticsAllowed ? 'On' : 'Off'}
                        </span>
                      </label>
                    </div>

                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => saveChoice(analyticsAllowed)}
                        className="px-5 py-2 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Save My Preferences
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
