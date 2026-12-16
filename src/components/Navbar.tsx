import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { STUDIO_COPY } from '../data/studioData';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenContact: () => void;
}

const NAV_ITEMS = [
  { id: 'studio', label: 'Studio', code: '02' },
  { id: 'productions', label: 'Productions', code: '03' },
  { id: 'playground', label: 'Playground', code: '04' },
];

const SECTION_INDEX_MAP: Record<string, string> = {
  hero: '01 / 06',
  studio: '02 / 06',
  productions: '03 / 06',
  playground: '04 / 06',
  wordplay: '05 / 06',
  footer: '06 / 06',
};

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onOpenContact,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleSelect = (id: string) => {
    setMobileOpen(false);
    if (id === 'contact') {
      onOpenContact();
      return;
    }
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#090909]/88 border-b border-white/10'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="mx-auto max-w-[1480px] px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('hero');
            }}
            data-magnetic="true"
            className="font-display font-var-condensed text-lg sm:text-xl tracking-[-0.02em] text-[#F1F0E9] hover:text-[#D5FF3F] transition-colors whitespace-nowrap shrink-0"
          >
            SEVEN<span className="text-[#D5FF3F]">FRAMES</span>
          </a>

          {/* Zone 2: Minimal Floating Nav Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item.id);
                  }}
                  className={`group relative py-1.5 font-mono-tech text-xs uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#D5FF3F]'
                      : 'text-[#888888] hover:text-[#F1F0E9]'
                  }`}
                >
                  <span className="inline-block transition-transform duration-200 group-hover:-translate-y-0.5">
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.span
                      layoutId="exp-nav-indicator"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute -bottom-0.5 left-0 right-0 h-[2px] bg-[#D5FF3F]"
                    />
                  )}
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => handleSelect('contact')}
              className="py-1.5 font-mono-tech text-xs uppercase tracking-[0.18em] text-[#888888] hover:text-[#F1F0E9] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Live Frame Counter + Primary CTA / Mobile Menu */}
          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden lg:inline-block font-mono-tech text-[11px] tracking-[0.18em] text-[#888888]">
              {SECTION_INDEX_MAP[activeSection] || '01 / 06'}
            </span>

            <a
              href={STUDIO_COPY.penFightUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="true"
              data-cursor="PLAY"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#D5FF3F] hover:bg-[#F1F0E9] text-[#090909] font-mono-tech text-xs font-semibold uppercase tracking-[0.16em] transition-colors whitespace-nowrap shrink-0"
            >
              Play Pen Fight
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#F1F0E9] hover:text-[#D5FF3F] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Oversized Kinetic Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(100% 0% 0% 0%)' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-30 bg-[#090909] flex flex-col justify-between pt-24 pb-10 px-6 md:hidden overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 noise-layer opacity-60"
            />

            <nav aria-label="Mobile Navigation" className="relative z-10 flex flex-col gap-3 mt-4">
              {[
                { id: 'studio', label: 'STUDIO', index: '02' },
                { id: 'productions', label: 'PRODUCTIONS', index: '03' },
                { id: 'playground', label: 'PLAYGROUND', index: '04' },
                { id: 'contact', label: 'CONTACT', index: '05' },
              ].map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, x: -32, skewX: 8 }}
                  animate={{ opacity: 1, x: 0, skewX: 0 }}
                  transition={{ delay: 0.08 + idx * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => handleSelect(item.id)}
                  className="group flex items-baseline justify-between py-3 border-b border-white/10 text-left cursor-pointer"
                >
                  <span className="font-display font-var-condensed text-5xl tracking-tight text-[#F1F0E9] group-hover:text-[#D5FF3F] transition-colors">
                    {item.label}
                  </span>
                  <span className="font-mono-tech text-xs text-[#444BFF]">
                    {item.index}
                  </span>
                </motion.button>
              ))}
            </nav>

            <div className="relative z-10 space-y-4">
              <a
                href={STUDIO_COPY.penFightUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-4 bg-[#D5FF3F] text-[#090909] font-mono-tech text-xs font-semibold uppercase tracking-[0.18em]"
              >
                ENTER PEN FIGHT
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <p className="font-mono-tech text-[11px] tracking-[0.2em] text-[#888888] text-center">
                {STUDIO_COPY.tagline}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
