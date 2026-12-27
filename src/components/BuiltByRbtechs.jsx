import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Mail, MessageCircle, Phone, X } from 'lucide-react';

const RBTECHS = {
  name: 'RBTECHS',
  role: 'Websites & Online Stores',
  phoneDisplay: '024 525 9221',
  phoneTel: '+233245259221',
  whatsappDigits: '233245259221',
  email: 'support@rbtechs.online',
};

export default function BuiltByRbtechs({
  siteName = "Muabby's Collection",
  siteDomain = 'muabbys.com',
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const waUrl = `https://wa.me/${RBTECHS.whatsappDigits}?text=${encodeURIComponent(
    `Hello RBTECHS, I saw the website you built for ${siteName} (${siteDomain}) and would like to inquire about getting one for my business.`
  )}`;

  const mailUrl = `mailto:${RBTECHS.email}?subject=${encodeURIComponent(
    `Website Inquiry (${siteName})`
  )}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex items-center gap-1 text-[11px] text-white/80 hover:text-white transition-colors cursor-pointer"
        aria-label="Site by RBTECHS"
      >
        <span>Site by</span>
        <span className="font-bold tracking-wide text-white underline underline-offset-4 decoration-white/40 group-hover:decoration-[#FFD400]">
          {RBTECHS.name}
        </span>
        <ArrowUpRight className="w-3 h-3 opacity-75 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[130] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3 sm:p-5 text-left"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-white text-slate-900 border border-slate-200 shadow-2xl p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold tracking-[0.12em] text-slate-950">
                    {RBTECHS.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{RBTECHS.role}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="p-1.5 text-slate-400 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[13px] text-slate-600 leading-relaxed">
                Designed and built the <span className="font-semibold text-slate-900">{siteName}</span> store.
                Reach out if you need a website for your business.
              </p>

              <div className="divide-y divide-slate-100 border-y border-slate-200 text-xs">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 flex items-center justify-between gap-3 text-slate-900 hover:text-emerald-700 transition-colors group"
                >
                  <span className="inline-flex items-center gap-2.5 font-semibold">
                    <MessageCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    WhatsApp
                  </span>
                  <span className="text-slate-500 group-hover:text-emerald-700 inline-flex items-center gap-1">
                    {RBTECHS.phoneDisplay}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>

                <a
                  href={`tel:${RBTECHS.phoneTel}`}
                  className="py-3 flex items-center justify-between gap-3 text-slate-900 hover:text-slate-600 transition-colors group"
                >
                  <span className="inline-flex items-center gap-2.5 font-semibold">
                    <Phone className="w-4 h-4 text-slate-700 shrink-0" />
                    Call
                  </span>
                  <span className="text-slate-500 inline-flex items-center gap-1">
                    {RBTECHS.phoneDisplay}
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>

                <a
                  href={mailUrl}
                  className="py-3 flex items-center justify-between gap-3 text-slate-900 hover:text-slate-600 transition-colors group"
                >
                  <span className="inline-flex items-center gap-2.5 font-semibold shrink-0">
                    <Mail className="w-4 h-4 text-slate-700 shrink-0" />
                    Email
                  </span>
                  <span className="text-slate-500 inline-flex items-center gap-1 break-all text-right">
                    {RBTECHS.email}
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
