import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler, CheckCircle2 } from 'lucide-react';

const SIZE_CHARTS = {
  men: {
    label: 'Men (40–46)',
    defaultCm: '26.5',
    minCm: 24,
    maxCm: 31,
    rows: [
      { size: 40, uk: '6.5', us: '7.5', cm: 25.0, maxCm: 25.3 },
      { size: 41, uk: '7', us: '8', cm: 25.8, maxCm: 26.0 },
      { size: 42, uk: '8', us: '9', cm: 26.5, maxCm: 26.7 },
      { size: 43, uk: '9', us: '10', cm: 27.2, maxCm: 27.4 },
      { size: 44, uk: '9.5', us: '10.5', cm: 27.9, maxCm: 28.2 },
      { size: 45, uk: '10.5', us: '11.5', cm: 28.6, maxCm: 29.0 },
      { size: 46, uk: '11.5', us: '12.5', cm: 29.4, maxCm: 30.5 },
    ],
  },
  ladies: {
    label: 'Ladies (36–42)',
    defaultCm: '24.0',
    minCm: 21.5,
    maxCm: 27.5,
    rows: [
      { size: 36, uk: '3.5', us: '5.5', cm: 22.8, maxCm: 23.1 },
      { size: 37, uk: '4', us: '6.5', cm: 23.5, maxCm: 23.8 },
      { size: 38, uk: '5', us: '7.5', cm: 24.1, maxCm: 24.4 },
      { size: 39, uk: '6', us: '8.5', cm: 24.8, maxCm: 25.1 },
      { size: 40, uk: '6.5', us: '9', cm: 25.4, maxCm: 25.7 },
      { size: 41, uk: '7.5', us: '10', cm: 26.0, maxCm: 26.4 },
      { size: 42, uk: '8', us: '10.5', cm: 26.7, maxCm: 27.5 },
    ],
  },
  kids: {
    label: 'Kids (28–35)',
    defaultCm: '20.0',
    minCm: 16.5,
    maxCm: 23.0,
    rows: [
      { size: 28, uk: '10K', us: '11K', cm: 17.3, maxCm: 17.6 },
      { size: 29, uk: '11K', us: '12K', cm: 18.0, maxCm: 18.3 },
      { size: 30, uk: '11.5K', us: '12.5K', cm: 18.7, maxCm: 19.0 },
      { size: 31, uk: '12.5K', us: '13.5K', cm: 19.3, maxCm: 19.6 },
      { size: 32, uk: '13K', us: '1Y', cm: 20.0, maxCm: 20.3 },
      { size: 33, uk: '1', us: '2Y', cm: 20.7, maxCm: 21.0 },
      { size: 34, uk: '2', us: '3Y', cm: 21.3, maxCm: 21.7 },
      { size: 35, uk: '2.5', us: '3.5Y', cm: 22.0, maxCm: 22.8 },
    ],
  },
};

export default function SizeGuideModal({ open, onClose }) {
  const [group, setGroup] = useState('men');
  const [footCm, setFootCm] = useState(SIZE_CHARTS.men.defaultCm);
  const [wideFoot, setWideFoot] = useState(false);

  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const activeChart = SIZE_CHARTS[group] || SIZE_CHARTS.men;
  const cmVal = parseFloat(footCm);
  const matched =
    !Number.isNaN(cmVal) && cmVal >= activeChart.minCm - 1 && cmVal <= activeChart.maxCm + 1
      ? activeChart.rows.find((r) => cmVal <= r.maxCm) || activeChart.rows[activeChart.rows.length - 1]
      : null;

  const maxChartSize = activeChart.rows[activeChart.rows.length - 1].size;
  const recommendedSize = matched ? Math.min(maxChartSize, matched.size + (wideFoot ? 1 : 0)) : null;

  const handleGroupSwitch = (nextGroup) => {
    setGroup(nextGroup);
    setFootCm(SIZE_CHARTS[nextGroup].defaultCm);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          data-lenis-prevent
          className="fixed inset-0 z-[95] bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="bg-white border border-slate-200 border-t-4 border-t-[#FFD400] w-full max-w-xl max-h-[90dvh] overflow-y-auto overscroll-contain p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B9FD9]">
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Muabby&apos;s Fit &amp; Size Finder</span>
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0C4A6E] mt-1">
                  Ghana Footwear Size Guide
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close size guide"
                className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Men / Ladies / Kids Tabs */}
            <div className="mt-4 grid grid-cols-3 gap-1.5 bg-[#EEF8FD] p-1 border border-sky-100">
              {Object.entries(SIZE_CHARTS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleGroupSwitch(key)}
                  className={`py-2 px-2 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
                    group === key
                      ? 'bg-[#0B2E52] text-white'
                      : 'text-slate-700 hover:text-[#0B2E52]'
                  }`}
                >
                  {cfg.label}
                </button>
              ))}
            </div>

            {/* Interactive Foot Length Finder */}
            <div className="mt-4 p-4 bg-[#EEF8FD] border border-sky-200 space-y-3">
              <div className="text-xs font-bold text-[#0C4A6E] uppercase tracking-wider">
                Quick Size Finder (Heel to Longest Toe)
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    min={activeChart.minCm - 1}
                    max={activeChart.maxCm + 1}
                    value={footCm}
                    onChange={(e) => setFootCm(e.target.value)}
                    className="w-24 px-3 py-2 text-sm font-bold border border-sky-300 bg-white text-[#0C4A6E] focus:outline-none focus:border-[#2B9FD9]"
                  />
                  <span className="text-xs font-semibold text-slate-600">cm</span>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wideFoot}
                    onChange={(e) => setWideFoot(e.target.checked)}
                  />
                  <span>Wide feet (+1 size for comfort)</span>
                </label>
              </div>

              {recommendedSize && (
                <div className="pt-2 border-t border-sky-200/80 flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Recommended Muabby&apos;s Size:
                  </span>
                  <span className="px-3 py-1 bg-[#EF232A] text-white font-bold tracking-wider">
                    Size {recommendedSize}
                  </span>
                </div>
              )}
            </div>

            {/* Conversion Table */}
            <div className="mt-4 overflow-x-auto border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="px-3.5 py-2.5 font-bold">Ghana Size</th>
                    <th className="px-3.5 py-2.5 font-bold">UK</th>
                    <th className="px-3.5 py-2.5 font-bold">US</th>
                    <th className="px-3.5 py-2.5 font-bold">Foot Length (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeChart.rows.map((row) => {
                    const isRec = recommendedSize === row.size;
                    return (
                      <tr
                        key={row.size}
                        className={isRec ? 'bg-[#EEF8FD] font-bold text-[#0C4A6E]' : 'text-slate-700'}
                      >
                        <td className="px-3.5 py-2.5">
                          Size {row.size}{' '}
                          {isRec && (
                            <span className="ml-1 text-[10px] text-[#EF232A]">★ Best Match</span>
                          )}
                        </td>
                        <td className="px-3.5 py-2.5">UK {row.uk}</td>
                        <td className="px-3.5 py-2.5">US {row.us}</td>
                        <td className="px-3.5 py-2.5">{row.cm.toFixed(1)} cm</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Practical Ghana Fit Notes */}
            <div className="mt-4 p-3.5 bg-[#F7FAFC] border border-slate-200 text-xs text-slate-600 space-y-1.5 leading-relaxed">
              <p>
                <strong className="text-slate-900">Shoes &amp; Half Shoes:</strong> True to standard Ghana sizing. If you wear thick socks or have wide feet, pick 1 size up.
              </p>
              <p>
                <strong className="text-slate-900">Slippers &amp; Royal Ahenema:</strong> True to size with comfortable open-toe room. Not sure? Tap WhatsApp on any pair and Abigail will help you pick in 1 minute.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
