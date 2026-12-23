import React from 'react';
import { ShieldCheck, Award, Truck, Boxes, ArrowRight, Building2, CheckCircle2, FileDown } from 'lucide-react';
import TradeFaqAccordion from '../components/TradeFaqAccordion';
import { DrawSkyRule, MaskedHeading, ScrollFlyIn } from '../components/EditorialReveal';
import { openCompanyProfilePdf } from '../lib/companyProfile';
import { ImageWithSkeleton } from '../components/Skeletons';
import { mergeSiteContent } from '../lib/siteContent';

const STANDARDS = [
  {
    icon: ShieldCheck,
    title: 'Hand-Inspected Quality',
    body: 'Every pair of slippers, loafers, backless half shoes, and royal Ahenema is individually checked for clean stitching, durable soles, and tidy finishing.',
  },
  {
    icon: Boxes,
    title: 'Direct Wholesale & Retail',
    body: 'Whether buying one personal pair or stocking a regional boutique with 24+ mixed cartons, every client gets direct workshop pricing.',
  },
  {
    icon: Truck,
    title: '16-Region Ghana Logistics',
    body: 'Same-day local rider dispatch paired with dependable next-day VIP, OA, and STC waybill delivery across every region of Ghana.',
  },
  {
    icon: Award,
    title: 'Built for Long-Term Partners',
    body: 'We support boutiques, WhatsApp resellers, wedding planners, and corporate buyers with repeat stock reliability and official proforma invoicing.',
  },
];

export default function AboutPage({ settings, productCount = 72, onNavigate }) {
  const content = mergeSiteContent(settings?.site_content);
  const { company, banners, faqs } = content;

  return (
    <div className="bg-white">
      {/* Executive Deep-Navy Corporate Header (Compact Side-by-Side on Mobile & Desktop!) */}
      <section className="relative overflow-hidden bg-[#0B2E52] text-white border-b-4 border-[#FFD400]">
        <svg
          aria-hidden="true"
          viewBox="0 0 360 320"
          className="pointer-events-none select-none absolute top-0 right-0 w-[200px] sm:w-[360px] h-auto opacity-[0.16]"
        >
          <polygon points="180,20 260,66 260,158 180,204 100,158 100,66" fill="#2B9FD9" />
          <polygon points="285,115 355,155 355,235 285,275 215,235 215,155" fill="#FFD400" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-16 grid grid-cols-12 gap-3 sm:gap-8 items-center">
          <ScrollFlyIn direction="left" className="col-span-7">
            <div className="inline-flex items-center gap-1.5 bg-[#FFD400] text-[#0B2E52] text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.14em] sm:tracking-[0.2em] px-2 sm:px-3 py-0.5 sm:py-1">
              <Building2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">Company Profile · About Us</span>
            </div>
            <MaskedHeading>
              <h1 className="font-editorial text-[20px] sm:text-5xl font-medium mt-2 sm:mt-4 leading-[1.08]">
                {company.about_headline}
              </h1>
            </MaskedHeading>
            <p className="mt-2 sm:mt-4 text-[11px] sm:text-base text-sky-100/90 max-w-2xl leading-snug sm:leading-relaxed line-clamp-3 sm:line-clamp-none">
              {company.about_intro}
            </p>
            <div className="mt-3 sm:mt-6 flex flex-wrap items-center gap-1.5 sm:gap-3">
              <button
                type="button"
                onClick={() => openCompanyProfilePdf(settings, productCount)}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2 sm:py-3 bg-[#FFD400] hover:bg-[#f2c900] text-[#0B2E52] text-[10px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                <FileDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Profile PDF</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/corporate')}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-5 py-2 sm:py-3 bg-white/12 hover:bg-white text-white hover:text-[#0B2E52] border border-white/30 text-[10px] sm:text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
              >
                <span>Corporate</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              </button>
            </div>
          </ScrollFlyIn>

          {/* Right: Layered Editorial Craft Visual Collage (Side-by-Side on Mobile!) */}
          <ScrollFlyIn direction="right" delay={0.12} className="col-span-5">
            <div className="relative p-1 sm:p-0">
              <div className="absolute -top-1 -right-1 sm:-top-2.5 sm:-right-2.5 w-full h-full border-2 border-[#FFD400] pointer-events-none" />
              <div className="relative bg-white p-1 sm:p-2 border border-white/30 shadow-2xl">
                <ImageWithSkeleton
                  src={banners.about_hero_image}
                  alt="Muabby's Collection Handcrafted Footwear"
                  wrapperClassName="w-full aspect-[4/3]"
                  className="w-full h-full object-cover"
                />
                <div className="mt-1 sm:mt-2 px-2 sm:px-3 py-1 sm:py-2 bg-[#0B2E52] text-white flex items-center justify-between text-[9px] sm:text-[11px] gap-1">
                  <span className="font-bold tracking-wider uppercase text-[#FFD400] truncate">{company.founded_label}</span>
                  <span className="text-sky-100 truncate">{productCount}+ Styles</span>
                </div>
              </div>
            </div>
          </ScrollFlyIn>
        </div>
      </section>

      {/* Company Story + Visual Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <ScrollFlyIn direction="left" className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B9FD9]">
                Who We Are
              </p>
              <MaskedHeading>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B2E52] mt-1">
                  From Everyday Stepping to Executive Wholesale Supply
                </h2>
              </MaskedHeading>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{company.story_p1}</p>
            <p className="text-sm text-slate-600 leading-relaxed">{company.story_p2}</p>

            {/* Real Founder / House Commitment Block with Abigail's Portrait */}
            <div className="p-4 sm:p-5 bg-[#EEF8FD] border-l-4 border-[#2B9FD9] flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="relative shrink-0">
                <img
                  src="/brand/abigail-founder.jpg"
                  alt="Abigail — Founder of Muabby's Collection"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover object-top border-[3px] border-[#FFD400] shadow-md bg-white"
                />
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#0B2E52] text-[#FFD400] text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 whitespace-nowrap">
                  Founder
                </span>
              </div>
              <div className="space-y-1.5">
                <p className="font-editorial text-lg sm:text-xl text-[#0B2E52] italic leading-snug">
                  “{company.founder_quote}”
                </p>
                <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0B2E52]">
                  — {company.founder_attribution}
                </div>
              </div>
            </div>
          </ScrollFlyIn>

          <ScrollFlyIn direction="right" delay={0.1} className="lg:col-span-6 grid grid-cols-2 gap-3 sm:gap-4">
            <div className="border border-slate-200 bg-white overflow-hidden shadow-xs">
              <ImageWithSkeleton
                src={banners.personal_wear_image}
                alt="Muabby's Personal Wear"
                wrapperClassName="w-full aspect-[4/3]"
                className="w-full h-full object-cover"
              />
              <div className="p-3 bg-[#F7FAFC] border-t border-slate-200">
                <div className="text-xs font-bold text-[#0B2E52]">Retail Division</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Single pairs · EU 40–46</div>
              </div>
            </div>

            <div className="border border-slate-200 bg-white overflow-hidden shadow-xs">
              <ImageWithSkeleton
                src={banners.wholesale_stock_image}
                alt="Muabby's Wholesale Supply"
                wrapperClassName="w-full aspect-[4/3]"
                className="w-full h-full object-cover"
              />
              <div className="p-3 bg-[#F7FAFC] border-t border-slate-200">
                <div className="text-xs font-bold text-[#0B2E52]">Wholesale &amp; Trade Desk</div>
                <div className="text-[11px] text-slate-500 mt-0.5">Mixed cartons from 6 pairs</div>
              </div>
            </div>

            {/* Executive Mission & Vision Cards */}
            <div className="p-4 sm:p-5 bg-[#0B2E52] text-white border-t-4 border-[#FFD400]">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFD400]">Our Mission</div>
              <p className="text-xs text-sky-100 leading-relaxed mt-2">
                {company.mission_text}
              </p>
            </div>
            <div className="p-4 sm:p-5 bg-[#2B9FD9] text-white border-t-4 border-[#0B2E52]">
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#FFD400]">Our Reach</div>
              <p className="text-xs text-white/95 leading-relaxed mt-2">
                {productCount}+ active footwear styles supplied directly to individuals, events, and resellers across 16 regions.
              </p>
            </div>
          </ScrollFlyIn>
        </div>
      </section>

      {/* 4 Corporate Standards */}
      <section className="bg-[#F7FAFC] border-y border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B9FD9]">
                How We Operate
              </p>
              <MaskedHeading>
                <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B2E52] mt-1">
                  Our Four Company Standards
                </h2>
              </MaskedHeading>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/corporate')}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#EF232A] hover:underline cursor-pointer"
            >
              <span>Explore Corporate &amp; Trade Procurement</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <DrawSkyRule className="mt-4 mb-7" accent />

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {STANDARDS.map(({ icon: Icon, title, body }, idx) => (
              <ScrollFlyIn key={title} delay={idx * 0.08} className="h-full">
                <div className="h-full bg-white border border-slate-200 hover:border-[#2B9FD9] p-4 sm:p-5 flex flex-col gap-3 transition-colors">
                  <div className="w-10 h-10 bg-[#EEF8FD] border border-sky-100 text-[#0B2E52] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#2B9FD9]" />
                  </div>
                  <h3 className="font-editorial text-lg sm:text-xl font-semibold text-[#0B2E52] leading-tight">
                    {title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{body}</p>
                </div>
              </ScrollFlyIn>
            ))}
          </div>
        </div>
      </section>

      {/* Official Trade Policies & FAQ Accordion */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <ScrollFlyIn className="text-center mb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#2B9FD9]">
            Transparency &amp; Terms
          </p>
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#0B2E52] mt-1">
            Official Trade Policies &amp; FAQ
          </h2>
        </ScrollFlyIn>

        <ScrollFlyIn delay={0.08}>
          <TradeFaqAccordion faqs={faqs} />
        </ScrollFlyIn>

        <ScrollFlyIn delay={0.12}>
          <div className="mt-10 p-6 sm:p-8 bg-[#0B2E52] text-white border-t-4 border-[#FFD400] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFD400]">
              <CheckCircle2 className="w-4 h-4" />
              <span>Ready to Shop or Partner?</span>
            </div>
            <h3 className="font-editorial text-2xl sm:text-3xl font-medium mt-1">
              Browse the Live Storefront or Request a Corporate Quote
            </h3>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-5 py-3 bg-[#2B9FD9] hover:bg-[#1B86BC] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Visit Storefront
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/corporate')}
              className="px-5 py-3 bg-[#EF232A] hover:bg-[#D1171E] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Corporate Quote
            </button>
          </div>
        </div>
        </ScrollFlyIn>
      </section>
    </div>
  );
}
