import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { DEFAULT_SITE_CONTENT } from '../lib/siteContent';

export default function TradeFaqAccordion({ faqs }) {
  const [openIdx, setOpenIdx] = useState(0);
  const items = Array.isArray(faqs) && faqs.length > 0 ? faqs : DEFAULT_SITE_CONTENT.faqs;

  if (items.length === 0) return null;

  return (
    <div className="divide-y divide-slate-200 border border-slate-200 bg-white">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.id || item.q}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              className="w-full px-4 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F7FAFC] transition-colors cursor-pointer"
            >
              <span className="text-xs sm:text-sm font-bold text-[#0B2E52] leading-snug">
                {item.q}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#2B9FD9] shrink-0 transition-transform duration-200 ${
                  isOpen ? 'rotate-180 text-[#EF232A]' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-4 sm:px-6 pb-4 text-xs sm:text-[13px] text-slate-600 leading-relaxed bg-[#F7FAFC]/60">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
