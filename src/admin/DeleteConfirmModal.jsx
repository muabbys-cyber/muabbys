import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, X, RefreshCw, ShieldAlert } from 'lucide-react';

/**
 * Muabby's Brand-Matched Animated Delete Confirmation Modal
 * Replaces all native browser window.confirm() dialogs with a crisp,
 * touch-friendly, spring-animated editorial modal.
 */
export default function DeleteConfirmModal({
  open,
  busy = false,
  eyebrow = 'Confirm Permanent Delete',
  title = 'Delete this item?',
  highlight = '',
  description = 'This action cannot be undone.',
  confirmLabel = 'Delete Permanently',
  secondaryLabel = '',
  cancelLabel = 'Keep It',
  onConfirm,
  onSecondary,
  onClose,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => !busy && onClose?.()}
          className="fixed inset-0 z-[120] bg-[#06182B]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 sm:p-5"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md bg-white border border-slate-200 shadow-[0_24px_65px_rgba(6,24,43,0.42)] overflow-hidden"
          >
            {/* Animated Crimson Top Accent Bar */}
            <div className="relative h-1.5 w-full bg-[#EF232A] overflow-hidden">
              <motion.div
                aria-hidden="true"
                initial={{ x: '-100%' }}
                animate={{ x: '220%' }}
                transition={{ repeat: Infinity, repeatDelay: 2.2, duration: 1.8, ease: 'easeInOut' }}
                className="absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFD400]/80 to-transparent"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              {/* Top Icon + Eyebrow + Close */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex items-center justify-center w-11 h-11 bg-rose-50 border border-rose-200 shrink-0">
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.35, 1], opacity: [0.45, 0, 0.45] }}
                      transition={{ repeat: Infinity, duration: 2.1, ease: 'easeInOut' }}
                      className="absolute inset-0 border-2 border-[#EF232A]/40"
                    />
                    <motion.div
                      initial={{ rotate: -14, scale: 0.85 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.05 }}
                    >
                      <Trash2 className="w-5 h-5 text-[#EF232A]" />
                    </motion.div>
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#EF232A]">
                      <ShieldAlert className="w-3 h-3" />
                      {eyebrow}
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B2E52] leading-snug mt-0.5">
                      {title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onClose?.()}
                  aria-label="Close confirmation"
                  className="p-1.5 text-slate-400 hover:text-[#0B2E52] hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Target Highlight Pill */}
              {highlight && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 }}
                  className="px-3.5 py-2.5 bg-[#F4F9FD] border-l-4 border-l-[#0B2E52] border border-slate-200 text-xs font-bold text-[#0B2E52] break-words"
                >
                  {highlight}
                </motion.div>
              )}

              {/* Warning Copy */}
              <div className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                {description}
              </div>

              {/* Action Buttons */}
              <div className="pt-1 flex flex-col gap-2">
                <motion.button
                  whileTap={{ scale: busy ? 1 : 0.98 }}
                  type="button"
                  disabled={busy}
                  onClick={() => onConfirm?.()}
                  className="w-full py-3 px-4 bg-[#EF232A] hover:bg-[#D1171E] disabled:opacity-60 text-white text-xs font-extrabold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  {busy ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  <span>{busy ? 'Deleting...' : confirmLabel}</span>
                </motion.button>

                {secondaryLabel && onSecondary && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSecondary?.()}
                    className="w-full py-2.5 px-4 border border-[#0B2E52]/30 hover:border-[#0B2E52] hover:bg-[#EEF8FD] text-[#0B2E52] disabled:opacity-50 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {secondaryLabel}
                  </button>
                )}

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onClose?.()}
                  className="w-full py-2.5 px-4 border border-slate-200 hover:bg-slate-50 text-slate-600 disabled:opacity-50 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  {cancelLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
