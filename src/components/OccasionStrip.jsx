import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { MaskedHeading, DrawSkyRule, EDITORIAL_EASE } from './EditorialReveal';

export const OCCASIONS = [
  {
    id: 'sunday-formal',
    label: 'Sunday & Formal',
    eyebrow: 'Church · Office · Dinner',
    description: 'Sharp patent & suede loafers and sleek horsebit half shoes.',
    image: '/products/shoes/shoe-03-black-white-patent-penny-loafer.webp',
    match: (p) =>
      p.category === 'Shoes' ||
      (p.category === 'Half Shoes' && !p.slug.includes('wholesale')),
  },
  {
    id: 'royal-events',
    label: 'Royal Events & Weddings',
    eyebrow: 'Ahenema · Engagements · Festivals',
    description: 'Hand-beaded Adinkra royal Ahenema and velvet tiger statement mules.',
    image: '/products/sandals/sandal-06-emerald-gold-adinkra-ahenema.webp',
    match: (p) =>
      p.slug.includes('ahenema') ||
      p.slug.includes('tiger') ||
      p.slug.includes('velvet') ||
      p.slug.includes('orange-croc'),
  },
  {
    id: 'everyday-weekend',
    label: 'Clean Everyday & Weekend',
    eyebrow: 'Slippers · Cork Sandals',
    description: 'Blue & white cross slides, quilted leather slippers, and contoured cork.',
    image: '/products/slippers/slipper-17-royal-blue-white-cross.webp',
    match: (p) =>
      p.category === 'Slippers' || p.slug.includes('cork') || p.slug.includes('strapped'),
  },
  {
    id: 'reseller-movers',
    label: 'Reseller Fast-Movers',
    eyebrow: 'Wholesale Packs · High Margin',
    description: 'Top-selling mixed packs ready for boutiques and WhatsApp sellers.',
    image: '/products/slippers/slipper-10-wholesale-colorful-cross-lineup.webp',
    match: (p) =>
      p.featured || p.badge === 'Wholesale Pack' || p.badge === 'Studio Cutout' || p.badge === 'Best Seller',
  },
];

export default function OccasionStrip({ products, activeOccasion, onSelectOccasion }) {
  const handleChoose = (occId) => {
    const next = activeOccasion === occId ? null : occId;
    onSelectOccasion(next);
    if (next) {
      const target = document.getElementById('shoe-rack') || document.getElementById('collection');
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="occasions" className="bg-[#F7FAFC] border-b border-slate-200 py-7 sm:py-16">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-4">
          <div>
            <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.2em] text-[#2B9FD9]">
              Curated for Every Setting in Ghana
            </p>
            <MaskedHeading>
              <h2 className="font-editorial text-2xl sm:text-4xl font-medium text-[#0C4A6E] mt-0.5 sm:mt-1">
                Shop by Occasion
              </h2>
            </MaskedHeading>
          </div>

          {activeOccasion && (
            <button
              type="button"
              onClick={() => onSelectOccasion(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#EEF8FD] border border-[#0B2E52] text-[#071E36] text-xs font-semibold cursor-pointer"
            >
              <span>Showing: {OCCASIONS.find((o) => o.id === activeOccasion)?.label}</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <DrawSkyRule className="mt-3 mb-4 sm:mt-4 sm:mb-7" />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {OCCASIONS.map((occ, idx) => {
            const count = products.filter(occ.match).length;
            const isActive = activeOccasion === occ.id;
            return (
              <motion.button
                key={occ.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06, ease: EDITORIAL_EASE }}
                onClick={() => handleChoose(occ.id)}
                className={`group text-left bg-white border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col cursor-pointer overflow-hidden ${
                  isActive
                    ? 'border-[#EF232A] ring-2 ring-[#EF232A]/25'
                    : 'border-slate-200 hover:border-[#2B9FD9]'
                }`}
              >
                <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-slate-100 overflow-hidden border-b border-slate-100">
                  <img
                    src={occ.image}
                    alt={occ.label}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <span
                    className={`absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider px-1.5 sm:px-2 py-0.5 ${
                      isActive ? 'bg-[#EF232A] text-white' : 'bg-white/95 text-[#0C4A6E] border border-slate-200'
                    }`}
                  >
                    {count} Styles
                  </span>
                </div>
                <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-1.5 sm:gap-2">
                  <div>
                    <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] sm:tracking-[0.16em] text-[#2B9FD9] truncate">
                      {occ.eyebrow}
                    </div>
                    <div className="flex items-start justify-between gap-1.5 mt-0.5 sm:mt-1">
                      <h3 className="font-editorial text-[15px] sm:text-xl font-semibold text-slate-950 leading-tight">
                        {occ.label}
                      </h3>
                      <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-[#0B2E52] shrink-0 mt-0.5 transition-colors" />
                    </div>
                    <p className="hidden sm:block text-xs text-slate-600 mt-1.5 leading-relaxed">{occ.description}</p>
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider pt-1 sm:pt-2 text-[#EF232A]">
                    {isActive ? 'Active · Tap to Reset' : 'Filter Styles →'}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
