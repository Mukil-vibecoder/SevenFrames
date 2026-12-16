import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PHILOSOPHY_FRAMES, PhilosophyFrame } from '../data/studioData';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

export const ManifestoSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const prefersReduced = useReducedMotionPreference();
  const activeFrame: PhilosophyFrame = PHILOSOPHY_FRAMES[activeIndex];

  return (
    <section
      id="studio"
      className="relative py-24 sm:py-36 px-4 sm:px-8 lg:px-12 bg-[#090909] border-t border-white/10 overflow-hidden"
    >
      {/* Dynamic reactive background visual field responding to active principle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-all duration-700"
        style={{
          background:
            activeFrame.accentColor === '#D5FF3F'
              ? 'radial-gradient(circle at 78% 35%, rgba(213, 255, 63, 0.14) 0%, rgba(9, 9, 9, 0) 58%)'
              : activeFrame.accentColor === '#444BFF'
              ? 'radial-gradient(circle at 78% 35%, rgba(68, 75, 255, 0.22) 0%, rgba(9, 9, 9, 0) 58%)'
              : 'radial-gradient(circle at 78% 35%, rgba(241, 240, 233, 0.1) 0%, rgba(9, 9, 9, 0) 58%)',
        }}
      />

      {/* Dynamic architectural cross-lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(241,240,233,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(241,240,233,0.06) 1px, transparent 1px)',
          backgroundSize: '120px 120px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1480px]">
        {/* Header Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/15">
          <div>
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D5FF3F]">
              02 · THE SEVEN-FRAME MANIFESTO
            </span>
            <h2 className="mt-3 font-display font-var-condensed text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] tracking-[-0.02em] text-[#F1F0E9]">
              SEVEN FRAMES.
              <br />
              INFINITE POSSIBILITIES.
            </h2>
          </div>

          <p className="font-mono-tech text-xs sm:text-sm tracking-[0.14em] text-[#888888] max-w-md">
            IDEAS DON&apos;T SIT STILL. HOVER OR SELECT ANY NUMERAL TO SHIFT THE
            INSTALLATION.
          </p>
        </div>

        {/* Experimental Asymmetrical Number Grid + Live Composition Stage */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left 7 Cols: Dynamic Oversized Numbers Grid (Zero Cards!) */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-8 sm:gap-y-12">
            {PHILOSOPHY_FRAMES.map((frame, idx) => {
              const isSelected = idx === activeIndex;
              // Asymmetrical spatial offsets across rows
              const offsetClass =
                idx === 1
                  ? 'sm:translate-y-6'
                  : idx === 3
                  ? 'sm:-translate-y-3'
                  : idx === 5
                  ? 'sm:translate-y-5'
                  : '';

              return (
                <motion.button
                  key={frame.number}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => setActiveIndex(idx)}
                  data-cursor="FRAME"
                  whileHover={prefersReduced ? undefined : { scale: 1.06 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className={`group relative text-left py-2 cursor-pointer focus-visible:outline-none ${offsetClass}`}
                >
                  {/* Large kinetic numeral */}
                  <div
                    className="font-display leading-[0.82] tracking-[-0.04em] text-7xl sm:text-8xl lg:text-[6.5rem] transition-all duration-300"
                    style={{
                      color: isSelected
                        ? frame.accentColor
                        : 'rgba(241, 240, 233, 0.22)',
                      fontVariationSettings: isSelected
                        ? '"wdth" 100, "wght" 800'
                        : '"wdth" 75, "wght" 300',
                    }}
                  >
                    {frame.number}
                  </div>

                  {/* Principle Label */}
                  <div className="mt-3 flex items-center gap-2">
                    <span
                      className={`h-[2px] transition-all duration-300 ${
                        isSelected ? 'w-6 bg-[#D5FF3F]' : 'w-2 bg-white/25'
                      }`}
                    />
                    <span
                      className={`font-mono-tech text-[11px] sm:text-xs tracking-[0.16em] transition-colors ${
                        isSelected
                          ? 'text-[#F1F0E9]'
                          : 'text-[#888888] group-hover:text-[#F1F0E9]'
                      }`}
                    >
                      {frame.title}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          {/* Right 5 Cols: Overlapping Masked Installation Reveal */}
          <div className="lg:col-span-5 relative pt-4 lg:pt-8 lg:pl-8 lg:border-l border-white/10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeFrame.number}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.4, x: 24 }
                }
                animate={{
                  clipPath: 'inset(0% 0% 0% 0%)',
                  opacity: 1,
                  x: 0,
                }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.2, x: -16 }
                }
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="relative"
              >
                {/* Dynamic Geometric Composition behind Principle */}
                <div className="relative h-44 sm:h-52 mb-8 flex items-center justify-center overflow-hidden bg-[#101012]">
                  <motion.div
                    initial={prefersReduced ? false : { rotate: -18, scale: 0.7 }}
                    animate={{ rotate: activeIndex * 18, scale: 1 }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="w-36 h-24 sm:w-48 sm:h-32 border-2 flex items-center justify-center"
                    style={{ borderColor: activeFrame.accentColor }}
                  >
                    <motion.div
                      animate={
                        prefersReduced
                          ? undefined
                          : { rotate: -activeIndex * 32, scale: 0.85 }
                      }
                      transition={{ duration: 0.5 }}
                      className="w-20 h-20 border border-[#F1F0E9]/45"
                    />
                  </motion.div>

                  <span className="absolute bottom-3 left-4 font-mono-tech text-[11px] tracking-[0.2em] text-[#888888]">
                    FRAME {activeFrame.number} / 07
                  </span>
                  <span
                    className="absolute top-3 right-4 font-mono-tech text-[11px] tracking-[0.18em]"
                    style={{ color: activeFrame.accentColor }}
                  >
                    {activeFrame.codeWord}
                  </span>
                </div>

                {/* Masked Principle Typography */}
                <h3 className="font-display font-var-expanded text-4xl sm:text-5xl text-[#F1F0E9] tracking-tight">
                  {activeFrame.title}
                </h3>

                <p
                  className="mt-3 font-display text-xl sm:text-2xl leading-snug"
                  style={{ color: activeFrame.accentColor }}
                >
                  {activeFrame.tagline}
                </p>

                <p className="mt-5 text-base text-[#F1F0E9]/80 leading-relaxed">
                  {activeFrame.editorialNote}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
