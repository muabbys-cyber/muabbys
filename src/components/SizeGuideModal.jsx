import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler, CheckCircle2 } from 'lucide-react';

const SIZE_ROWS = [
  { eu: 40, uk: '6.5', us: '7.5', cm: 25.0, minCm: 24.4, maxCm: 25.3 },
  { eu: 41, uk: '7', us: '8', cm: 25.8, minCm: 25.4, maxCm: 26.0 },
  { eu: 42, uk: '8', us: '9', cm: 26.5, minCm: 26.1, maxCm: 26.7 },
  { eu: 43, uk: '9', us: '10', cm: 27.2, minCm: 26.8, maxCm: 27.4 },
  { eu: 44, uk: '9.5', us: '10.5', cm: 27.9, minCm: 27.5, maxCm: 28.2 },
  { eu: 45, uk: '10.5', us: '11.5', cm: 28.6, minCm: 28.3, maxCm: 29.0 },
  { eu: 46, uk: '11.5', us: '12.5', cm: 29.4, minCm: 29.1, maxCm: 30.2 },
];

export default function SizeGuideModal({ open, onClose }) {
  const [footCm, setFootCm] = useState('26.5');
  const [wideFoot, setWideFoot] = useState(false);

  if (!open) return null;

  const cmVal = parseFloat(footCm);
  const matched =
    !Number.isNaN(cmVal) && cmVal >= 23 && cmVal <= 32
      ? SIZE_ROWS.find((r) => cmVal <= r.maxCm) || SIZE_ROWS[SIZE_ROWS.length - 1]
      : null;

  const recommendedEu = matched ? Math.min(46, matched.eu + (wideFoot ? 1 : 0)) : null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] bg-slate-950/50 backdrop-blur-[2px] flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border border-slate-200 w-full max-w-xl max-h-[92vh] overflow-y-auto p-6 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#2B9FD9]">
                <Ruler className="w-3.5 h-3.5" />
                <span>Muabby's Fit &amp; Size Finder</span>
              </span>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#0C4A6E] mt-1">
                EU / UK / CM Footwear Size Guide
              </h3>
            </div>
            <button
              onClick={onClose}
              aria-label="Close size guide"
              className="p-1.5 border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Foot Length Finder */}
          <div className="mt-5 p-4 bg-[#EEF8FD] border border-sky-200 space-y-3">
            <div className="text-xs font-bold text-[#0C4A6E] uppercase tracking-wider">
              Quick Size Finder (Heel to Longest Toe)
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="23"
                  max="31"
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
                <span>I have wide feet (+1 size for comfort)</span>
              </label>
            </div>

            {recommendedEu && (
              <div className="pt-2 border-t border-sky-200/80 flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Recommended Muabby's Size:
                </span>
                <span className="px-3 py-1 bg-[#0B2E52] text-white font-bold tracking-wider">
                  EU {recommendedEu}
                </span>
              </div>
            )}
          </div>

          {/* Conversion Table */}
          <div className="mt-5 overflow-x-auto border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-bold">EU (Ghana Standard)</th>
                  <th className="px-3.5 py-2.5 font-bold">UK</th>
                  <th className="px-3.5 py-2.5 font-bold">US</th>
                  <th className="px-3.5 py-2.5 font-bold">Foot Length (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SIZE_ROWS.map((row) => {
                  const isRec = recommendedEu === row.eu;
                  return (
                    <tr
                      key={row.eu}
                      className={isRec ? 'bg-[#EEF8FD] font-bold text-[#0C4A6E]' : 'text-slate-700'}
                    >
                      <td className="px-3.5 py-2.5">
                        EU {row.eu} {isRec && <span className="ml-1 text-[10px] text-[#0B2E52]">★ Best Match</span>}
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
              <strong className="text-slate-900">Loafers &amp; Half Shoes:</strong> True to standard EU sizing. If you wear thick socks or have a broad forefoot, step up 1 size.
            </p>
            <p>
              <strong className="text-slate-900">Palm Slippers, Cork Sandals &amp; Royal Ahenema:</strong> True to size with comfortable open-toe room. Need help? Tap WhatsApp on any shoe and we'll confirm fit in 1 minute.
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
