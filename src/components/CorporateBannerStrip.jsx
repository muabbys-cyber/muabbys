import React from 'react';
import { Building2, Briefcase, FileText, ArrowRight } from 'lucide-react';

export default function CorporateBannerStrip({ onNavigate }) {
  return (
    <section className="bg-[#F7FAFC] border-b border-slate-200 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="bg-[#0B2E52] text-white border-t-4 border-[#FFD400] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FFD400]">
              <Building2 className="w-3.5 h-3.5" />
              <span>Muabby’s Collection · Registered Footwear House</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-4xl font-medium mt-2 leading-tight">
              Corporate Gifting, Weddings &amp; Boutique Supply?
            </h2>
            <p className="text-xs sm:text-sm text-sky-100/90 mt-2 leading-relaxed max-w-xl">
              Learn our company story, review official trade &amp; delivery terms, or request a formal Proforma Invoice for bulk procurement across Ghana.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('/about')}
              className="p-3 bg-white/10 hover:bg-white text-white hover:text-[#0B2E52] border border-white/25 text-left transition-colors cursor-pointer"
            >
              <Building2 className="w-4 h-4 text-[#FFD400] mb-1.5" />
              <div className="text-xs font-bold">About Us</div>
              <div className="text-[10px] opacity-80 mt-0.5">Story &amp; Policies →</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/corporate')}
              className="p-3 bg-[#EF232A] hover:bg-[#D1171E] text-white border border-[#EF232A] text-left transition-colors cursor-pointer"
            >
              <Briefcase className="w-4 h-4 text-[#FFD400] mb-1.5" />
              <div className="text-xs font-bold">Corporate Desk</div>
              <div className="text-[10px] text-rose-100 mt-0.5">Proforma Quotes →</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="col-span-2 sm:col-span-1 lg:col-span-2 px-4 py-2.5 bg-white text-[#0B2E52] hover:bg-[#EEF8FD] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-between transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-[#2B9FD9]" />
                <span>Contact Office &amp; Business Hours</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
