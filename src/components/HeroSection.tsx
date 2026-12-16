import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HeroSculptureCanvas } from './HeroSculptureCanvas';
import { MagneticButton } from './MagneticButton';
import { STUDIO_COPY } from '../data/studioData';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface HeroSectionProps {
  onExploreProductions: () => void;
  onExploreStudio: () => void;
}

const SPLIT_WORD_ONE = 'FRAME'.split('');
const SPLIT_WORD_TWO = 'EXPERIENCES.'.split('');

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreProductions,
  onExploreStudio,
}) => {
  const headlineRef = useRef<HTMLDivElement>(null);
  const [cursorDelta, setCursorDelta] = useState({ x: 0, y: 0, active: false });
  const prefersReduced = useReducedMotionPreference();

  const handleHeadlineMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !headlineRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = headlineRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setCursorDelta({ x: nx, y: ny, active: true });
  };

  const handleHeadlineLeave = () => {
    setCursorDelta({ x: 0, y: 0, active: false });
  };

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex flex-col justify-between pt-20 pb-8 px-4 sm:px-8 lg:px-12 overflow-hidden bg-[#090909]"
    >
      {/* Interactive 7-Frame WebGL Sculpture with Bloom + Chromatic Post-Processing */}
      <HeroSculptureCanvas />

      {/* Subtle atmospheric contrast scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(9,9,9,0.22) 0%, rgba(9,9,9,0.72) 100%)',
        }}
      />

      {/* Top Studio Identifier Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1480px] flex flex-wrap items-center justify-between gap-4 pt-4">
        <div className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] text-[#F1F0E9]/85 uppercase">
          INDEPENDENT CREATIVE GAME STUDIO
        </div>
        <div className="font-mono-tech text-[11px] sm:text-xs tracking-[0.22em] text-[#D5FF3F] uppercase">
          EST. 2026 · {STUDIO_COPY.tagline}
        </div>
      </div>

      {/* Viewport-Spanning Kinetic Exhibition Typography */}
      <div
        ref={headlineRef}
        onMouseMove={handleHeadlineMove}
        onMouseLeave={handleHeadlineLeave}
        className="relative z-10 mx-auto w-full max-w-[1480px] my-auto py-10 sm:py-14 select-none"
      >
        {/* Top line: condensed staggered entrance */}
        <motion.p
          initial={prefersReduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="font-display font-var-light text-2xl sm:text-4xl lg:text-5xl tracking-[-0.01em] text-[#F1F0E9]/90 mb-2 sm:mb-4"
        >
          WE DON&apos;T JUST MAKE GAMES.
        </motion.p>

        {/* Hero Kinetic Centerpiece: WE FRAME EXPERIENCES. */}
        <h1 className="font-display font-var-condensed uppercase leading-[0.86] tracking-[-0.035em] text-[#F1F0E9]">
          <span className="block text-[13vw] sm:text-[10.5vw] lg:text-[9.5vw] xl:text-[8.6rem]">
            WE{' '}
            <span
              className="relative inline-flex text-[#D5FF3F]"
              data-cursor="GLITCH"
            >
              {/* Chromatic cobalt ghost layer reacting to cursor */}
              {!prefersReduced && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 text-[#444BFF] opacity-70 mix-blend-screen transition-transform duration-150"
                  style={{
                    transform: `translate3d(${(cursorDelta.x * -12).toFixed(1)}px, ${(
                      cursorDelta.y * 8
                    ).toFixed(1)}px, 0)`,
                  }}
                >
                  FRAME
                </span>
              )}

              {/* Individual responsive characters */}
              <span className="relative z-10 inline-flex">
                {SPLIT_WORD_ONE.map((char, i) => {
                  const spread = (i - 2) * (cursorDelta.active ? cursorDelta.x * 7 : 0);
                  const lift =
                    (i % 2 === 0 ? -1 : 1) * (cursorDelta.active ? cursorDelta.y * 8 : 0);
                  return (
                    <motion.span
                      key={i}
                      initial={prefersReduced ? false : { opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.08 + i * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="inline-block transition-transform duration-150"
                      style={
                        prefersReduced
                          ? undefined
                          : {
                              transform: `translate3d(${spread.toFixed(1)}px, ${lift.toFixed(
                                1
                              )}px, 0)`,
                              fontVariationSettings: cursorDelta.active
                                ? `"wdth" ${95 - Math.abs(cursorDelta.x) * 18}, "wght" 800`
                                : undefined,
                            }
                      }
                    >
                      {char}
                    </motion.span>
                  );
                })}
              </span>
            </span>
          </span>

          <span className="relative block text-[11.5vw] sm:text-[9.5vw] lg:text-[8.8vw] xl:text-[8rem] mt-1 sm:mt-2">
            {/* Layered off-white displacement echo */}
            {!prefersReduced && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 text-[#F1F0E9]/15 transition-transform duration-200"
                style={{
                  transform: `translate3d(${(cursorDelta.x * 16).toFixed(1)}px, ${(
                    cursorDelta.y * -10
                  ).toFixed(1)}px, 0)`,
                }}
              >
                EXPERIENCES.
              </span>
            )}

            <span className="relative z-10 inline-flex flex-wrap">
              {SPLIT_WORD_TWO.map((char, i) => {
                const waveY = cursorDelta.active
                  ? Math.sin(i * 0.7 + cursorDelta.x * 3) * cursorDelta.y * 9
                  : 0;
                return (
                  <motion.span
                    key={i}
                    initial={prefersReduced ? false : { opacity: 0, y: 48 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.6,
                      delay: 0.22 + i * 0.03,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="inline-block transition-transform duration-150"
                    style={
                      prefersReduced
                        ? undefined
                        : {
                            transform: `translate3d(0, ${waveY.toFixed(1)}px, 0)`,
                          }
                    }
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
          </span>
        </h1>

        {/* Supporting wordplay + Exhibition actions */}
        <div className="mt-8 sm:mt-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6">
            <p className="font-display font-var-expanded text-xl sm:text-2xl text-[#F1F0E9]">
              Reality has limits.{' '}
              <span className="text-[#D5FF3F]">Creativity doesn&apos;t.</span>
            </p>
            <p className="mt-2 text-sm sm:text-base text-[#888888] max-w-md">
              SevenFrames Studios builds interactive worlds where imagination,
              spatial code, and play collide.
            </p>
          </div>

          <div className="md:col-span-6 flex flex-wrap md:justify-end items-center gap-5">
            <MagneticButton
              onClick={onExploreProductions}
              className="inline-flex items-center gap-3 px-6 py-3.5 min-h-[44px] bg-[#D5FF3F] hover:bg-[#F1F0E9] text-[#090909] font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span data-magnetic="true" data-cursor="EXPLORE">
                EXPLORE PRODUCTIONS
              </span>
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </MagneticButton>

            <a
              href={STUDIO_COPY.penFightUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-magnetic="true"
              data-cursor="PLAY"
              className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[44px] border border-[#F1F0E9]/25 hover:border-[#444BFF] hover:bg-[#444BFF] text-[#F1F0E9] font-mono-tech text-xs uppercase tracking-[0.18em] transition-colors whitespace-nowrap"
            >
              ENTER PEN FIGHT
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Scroll Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1480px] flex items-center justify-between gap-4 pt-5 border-t border-white/10">
        <span className="font-mono-tech text-[11px] tracking-[0.18em] text-[#888888]">
          MOVE POINTER TO DISTORT 3D FRAMES
        </span>

        <button
          type="button"
          onClick={onExploreStudio}
          className="group flex items-center gap-3 font-mono-tech text-[11px] tracking-[0.2em] text-[#F1F0E9] hover:text-[#D5FF3F] transition-colors cursor-pointer uppercase"
        >
          <span>SCROLL INTO EXHIBITION</span>
          <span className="relative w-10 h-[2px] bg-white/20 overflow-hidden">
            <motion.span
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-y-0 left-0 w-1/2 bg-[#D5FF3F]"
            />
          </span>
        </button>
      </div>
    </section>
  );
};
