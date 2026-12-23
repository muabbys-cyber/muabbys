import React from 'react';
import { Building2, Briefcase, FileText, ArrowRight } from 'lucide-react';

export default function CorporateBannerStrip({ onNavigate }) {
  return (
    <section className="bg-[#F7FAFC] border-b border-slate-200 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="bg-[#0B2E52] text-white border-t-4 border-[#FFD400] p-4 sm:p-8 lg:p-10 grid grid-cols-12 gap-3 sm:gap-6 items-center">
          <div className="col-span-7">
            <div className="inline-flex items-center gap-1.5 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.2em] text-[#FFD400]">
              <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">Registered Footwear House</span>
            </div>
            <h2 className="font-editorial text-lg sm:text-4xl font-medium mt-1.5 sm:mt-2 leading-tight">
              Corporate Gifting, Weddings &amp; Boutique Supply?
            </h2>
            <p className="text-[11px] sm:text-sm text-sky-100/90 mt-1.5 sm:mt-2 leading-snug sm:leading-relaxed max-w-xl line-clamp-3 sm:line-clamp-none">
              Learn our company story, review official trade &amp; delivery terms, or request a formal Proforma Invoice for bulk procurement across Ghana.
            </p>
          </div>

          <div className="col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="p-2 sm:p-3 bg-white/10 hover:bg-white text-white hover:text-[#0B2E52] border border-white/25 text-left transition-colors cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFD400] mb-1" />
              <div className="text-[11px] sm:text-xs font-bold leading-tight">About Us</div>
              <div className="text-[9px] sm:text-[10px] opacity-80 mt-0.5 truncate">Story &amp; Profile →</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/corporate')}
              className="p-2 sm:p-3 bg-[#EF232A] hover:bg-[#D1171E] text-white border border-[#EF232A] text-left transition-colors cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFD400] mb-1" />
              <div className="text-[11px] sm:text-xs font-bold leading-tight">Corporate Desk</div>
              <div className="text-[9px] sm:text-[10px] text-rose-100 mt-0.5 truncate">Proforma Quotes →</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="sm:col-span-2 px-2.5 sm:px-4 py-2 sm:py-2.5 bg-white text-[#0B2E52] hover:bg-[#EEF8FD] text-[10px] sm:text-xs font-bold uppercase tracking-wider inline-flex items-center justify-between gap-1 transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#2B9FD9] shrink-0" />
                <span className="truncate">Contact Office</span>
              </span>
              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
