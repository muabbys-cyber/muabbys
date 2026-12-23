import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import { MaskedHeading, DrawSkyRule, EDITORIAL_EASE } from './EditorialReveal';
import { boutiqueAudio } from '../lib/boutiqueAudio';

const DOOR_META = [
  {
    num: '01',
    category: 'Slippers',
    title: 'Palm Slippers & Slides',
    subtitle: 'Hand-cut leather, suede, denim & woven cross-straps built for crisp daily wear.',
    shortTag: 'Daily & Weekend',
    fallbackImg: '/products/slippers/slipper-17-royal-blue-white-cross.webp',
    accentBg: 'bg-[#EEF8FD]',
  },
  {
    num: '02',
    category: 'Shoes',
    title: 'Loafers & Dress Shoes',
    subtitle: 'Patent leather, suede horsebit, and heavy lug-sole loafers for formal settings.',
    shortTag: 'Formal & Church',
    fallbackImg: '/products/shoes/shoe-11-orange-croc-horsebit-chunky-loafer.webp',
    accentBg: 'bg-[#F6FAFD]',
  },
  {
    num: '03',
    category: 'Half Shoes',
    title: 'Backless Half Shoes',
    subtitle: 'Effortless slip-on horsebit, double-monk, and velvet mules for smart tailoring.',
    shortTag: 'Smart Kaftan & Suit',
    fallbackImg: '/products/half-shoes/half-shoe-03-black-glossy-horsebit.webp',
    accentBg: 'bg-[#EEF8FD]',
  },
  {
    num: '04',
    category: 'Sandals',
    title: 'Sandals & Royal Ahenema',
    subtitle: 'Double-buckle cork sandals and hand-beaded royal Adinkra Ahenema craft.',
    shortTag: 'Heritage & Leisure',
    fallbackImg: '/products/sandals/sandal-06-emerald-gold-adinkra-ahenema.webp',
    accentBg: 'bg-[#F6FAFD]',
  },
];

export default function CategoryDoors({ products, activeCategory, onSelectCategory }) {
  const [expandedCat, setExpandedCat] = useState(
    activeCategory && activeCategory !== 'All' ? activeCategory : 'Slippers'
  );

  const handlePick = (cat) => {
    boutiqueAudio.playShelfPickup();
    onSelectCategory(cat);
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="categories" className="bg-white border-b border-slate-200 py-7 sm:py-16">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
              Browse by Footwear Type
            </p>
            <MaskedHeading>
              <h2 className="font-editorial text-2xl sm:text-4xl font-medium text-[#0C4A6E] mt-0.5 sm:mt-1">
                Four Signature Boutique Doors
              </h2>
            </MaskedHeading>
          </div>
          <button
            onClick={() => handlePick('All')}
            className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-[#0C4A6E] hover:text-[#0B2E52] transition-colors cursor-pointer"
          >
            All {products.length} Styles →
          </button>
        </div>

        <DrawSkyRule className="mt-3 mb-4 sm:mt-4 sm:mb-7" />

        {/* DESKTOP: 4 Interactive Expanding Architectural Boutique Doors (Zero Grid Repetition) */}
        <div className="hidden lg:flex h-[410px] gap-3">
          {DOOR_META.map((door) => {
            const catItems = products.filter((p) => p.category === door.category);
            const count = catItems.length;
            const minRetail = catItems.length
              ? Math.min(...catItems.map((p) => Number(p.retail_price || 180)))
              : 180;
            const minBulk = catItems.length
              ? Math.min(...catItems.map((p) => Number(p.wholesale_price || 135)))
              : 135;

            const isExpanded = expandedCat === door.category;
            const isSelected = activeCategory === door.category;

            return (
              <div
                key={door.category}
                onMouseEnter={() => setExpandedCat(door.category)}
                onClick={() => handlePick(door.category)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePick(door.category);
                  }
                }}
                style={{ flex: isExpanded ? 2.35 : 1 }}
                className={`group relative overflow-hidden border transition-[flex,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#EF232A] ring-1 ring-[#EF232A]'
                    : isExpanded
                    ? 'border-[#2B9FD9] shadow-[0_18px_38px_rgba(12,74,110,0.12)]'
                    : 'border-slate-200 hover:border-[#2B9FD9]'
                } bg-white`}
              >
                {/* Brushed-Brass & Sky Top Door Transom Trim */}
                <div
                  className={`h-1.5 w-full transition-colors duration-300 ${
                    isExpanded
                      ? 'bg-[#FFD400]'
                      : 'bg-[#E6F5FD]'
                  }`}
                />

                {/* Door Header Number + Count */}
                <div className="px-5 pt-4 flex items-center justify-between gap-2 z-10">
                  <span className="font-editorial text-lg font-bold text-[#0C4A6E]">
                    {door.num}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-0.5 border transition-colors ${
                      isExpanded
                        ? 'bg-[#EEF8FD] border-[#B3DFFA] text-[#0C4A6E]'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    {count} Styles
                  </span>
                </div>

                {/* Door Visual Stage */}
                <div className="relative flex-1 px-5 py-3 flex items-center justify-center overflow-hidden">
                  <div
                    className={`w-full h-full ${door.accentBg} border border-slate-100 flex items-center justify-center p-4 overflow-hidden transition-all duration-500`}
                  >
                    <img
                      src={door.fallbackImg}
                      alt={door.title}
                      loading="lazy"
                      className={`max-h-full max-w-full object-contain transition-transform duration-700 ease-out ${
                        isExpanded ? 'scale-105' : 'scale-95 opacity-90'
                      }`}
                    />
                  </div>
                </div>

                {/* Door Bottom Plaque (Expands cleanly when active) */}
                <div className="px-5 pb-5 pt-2 bg-white border-t border-slate-100">
                  <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#2B9FD9]">
                    {door.shortTag}
                  </div>
                  <div className="flex items-start justify-between gap-2 mt-0.5">
                    <h3 className="font-editorial text-2xl font-semibold text-slate-950 leading-tight truncate">
                      {door.title}
                    </h3>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 mt-1 transition-all duration-300 ${
                        isExpanded
                          ? 'text-[#EF232A] translate-x-0.5 -translate-y-0.5'
                          : 'text-slate-400'
                      }`}
                    />
                  </div>

                  {/* Expanded Detail Copy + Direct Price & CTA */}
                  <div
                    className={`overflow-hidden transition-all duration-500 ${
                      isExpanded ? 'max-h-28 opacity-100 mt-2' : 'max-h-0 opacity-0 mt-0'
                    }`}
                  >
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {door.subtitle}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="text-[11px] font-semibold text-[#0C4A6E]">
                        From <span className="font-bold">GHS {minRetail}</span>{' '}
                        <span className="text-slate-400">· Bulk GHS {minBulk}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 bg-[#EF232A] text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5">
                        <span>Explore</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* MOBILE & TABLET: Compact Native 2-Column Door Cards */}
        <div className="grid lg:hidden grid-cols-2 gap-2.5 sm:gap-5">
          {DOOR_META.map((door, idx) => {
            const count = products.filter((p) => p.category === door.category).length;
            const isSelected = activeCategory === door.category;
            return (
              <motion.button
                key={door.category}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                onClick={() => handlePick(door.category)}
                className={`group text-left bg-white border transition-all duration-300 flex flex-col cursor-pointer ${
                  isSelected ? 'border-[#EF232A] ring-1 ring-[#EF232A]' : 'border-slate-200 hover:border-[#2B9FD9]'
                }`}
              >
                <div className="h-1 w-full bg-[#FFD400]" />
                <div className="aspect-[4/3] w-full bg-[#F7FAFC] border-b border-slate-100 overflow-hidden p-2 sm:p-3 flex items-center justify-center">
                  <img
                    src={door.fallbackImg}
                    alt={door.title}
                    loading="lazy"
                    className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-2.5 sm:p-3.5 flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#2B9FD9]">
                      {door.num} · {count} Styles
                    </div>
                    <h3 className="font-editorial text-[15px] sm:text-lg font-semibold text-slate-950 leading-tight mt-0.5">
                      {door.title}
                    </h3>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#EF232A] shrink-0 mt-0.5" />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
