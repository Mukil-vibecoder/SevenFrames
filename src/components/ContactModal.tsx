import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Mail, X } from 'lucide-react';
import { STUDIO_COPY } from '../data/studioData';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_COPY.contactEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090909]/85 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Contact SevenFrames Studios"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#101012] border border-[#D5FF3F]/50 p-7 sm:p-10"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs tracking-[0.2em] text-[#D5FF3F]">
                  OPEN TRANSMISSION
                </p>
                <h3 className="mt-2 font-display font-var-condensed text-4xl sm:text-5xl uppercase text-[#F1F0E9]">
                  TALK TO THE STUDIO.
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close contact dialog"
                className="inline-flex items-center justify-center w-10 h-10 border border-white/15 text-[#888888] hover:text-[#D5FF3F] hover:border-[#D5FF3F] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-sm sm:text-base text-[#F1F0E9]/75 leading-relaxed">
              Collaborations, experimental prototypes, publishing inquiries, or
              feedback on Pen Fight—send a signal directly.
            </p>

            <div className="mt-7 p-4 bg-[#090909] border border-white/15 flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono-tech text-sm text-[#F1F0E9]">
                {STUDIO_COPY.contactEmail}
              </span>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-2 px-3 py-1.5 border border-white/15 hover:border-[#D5FF3F] font-mono-tech text-xs text-[#D5FF3F] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    COPIED
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    COPY
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={`mailto:${STUDIO_COPY.contactEmail}?subject=Hello%20SevenFrames%20Studios`}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] bg-[#D5FF3F] hover:bg-[#F1F0E9] text-[#090909] font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                OPEN MAIL
              </a>

              <a
                href={STUDIO_COPY.penFightUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] border border-white/25 hover:border-[#444BFF] hover:bg-[#444BFF] text-[#F1F0E9] font-mono-tech text-xs uppercase tracking-[0.16em] transition-colors"
              >
                ENTER PEN FIGHT
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
