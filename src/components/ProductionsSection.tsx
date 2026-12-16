import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Eye, Play, Sparkles } from 'lucide-react';
import { PRODUCTIONS } from '../data/studioData';
import { PenFightStageCanvas } from './PenFightStageCanvas';
import { BeyondFrame3D } from './BeyondFrame3D';
import { MagneticButton } from './MagneticButton';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

gsap.registerPlugin(ScrollTrigger);

export const ProductionsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const horizontalWrapperRef = useRef<HTMLDivElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);

  const prefersReduced = useReducedMotionPreference();
  const [penTitleOffset, setPenTitleOffset] = useState({ x: 0, y: 0 });
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [slitPos, setSlitPos] = useState(50);

  const penFight = PRODUCTIONS[0];
  const nextFrame = PRODUCTIONS[1];
  const beyondFrame = PRODUCTIONS[2];

  useEffect(() => {
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Scrub production 001 oversized numeral
      gsap.fromTo(
        '.prod-001-num',
        { x: -40, opacity: 0.2 },
        {
          x: 0,
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.prod-001-stage',
            start: 'top 80%',
            end: 'top 30%',
            scrub: 0.8,
          },
        }
      );

      // Pinned horizontal lateral gallery on desktop (>= 1024px) for Productions 002 & 003
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px)', () => {
        if (!horizontalWrapperRef.current || !horizontalTrackRef.current) return;
        const track = horizontalTrackRef.current;
        const getScrollDist = () => Math.max(track.scrollWidth - window.innerWidth, 0);

        gsap.to(track, {
          x: () => -getScrollDist(),
          ease: 'none',
          scrollTrigger: {
            trigger: horizontalWrapperRef.current,
            start: 'top top',
            end: () => `+=${getScrollDist()}`,
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="productions"
      ref={sectionRef}
      className="relative bg-[#090909] border-t border-white/10 overflow-x-clip"
    >
      {/* Section Header */}
      <div className="mx-auto max-w-[1480px] px-4 sm:px-8 lg:px-12 pt-24 sm:pt-32 pb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D5FF3F]">
            03 · SELECTED PRODUCTIONS
          </span>
          <h2 className="mt-3 font-display font-var-condensed text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.88] text-[#F1F0E9]">
            WE MAKE THE
            <br />
            <span className="text-[#444BFF]">UNIMAGINED,</span> PLAYABLE.
          </h2>
        </div>

        <p className="font-mono-tech text-xs sm:text-sm tracking-[0.14em] text-[#888888] max-w-sm">
          WORLDS WE&apos;VE IMAGINED. EXPERIENCES WE&apos;VE BUILT.
        </p>
      </div>

      {/* PRODUCTION 001: PEN FIGHT — Full-Bleed Immersive WebGL Stage */}
      <article className="prod-001-stage relative w-full py-8 sm:py-14 px-4 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1480px] relative">
          {/* Oversized Overlapping Production Numeral */}
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-4">
            <div className="flex items-baseline gap-4">
              <span className="prod-001-num font-display font-var-condensed text-6xl sm:text-8xl lg:text-9xl leading-none text-[#D5FF3F]">
                {penFight.number}
              </span>
              <span className="font-mono-tech text-xs tracking-[0.18em] text-[#F1F0E9]/85">
                {penFight.category} · {penFight.status}
              </span>
            </div>

            <span className="font-mono-tech text-[11px] tracking-[0.2em] text-[#888888]">
              {penFight.wordplay}
            </span>
          </div>

          {/* Immersive WebGL Classroom Stage + Floating Pens */}
          <div
            onMouseMove={(e) => {
              if (prefersReduced) return;
              const r = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - r.left) / r.width - 0.5) * 24;
              const y = ((e.clientY - r.top) / r.height - 0.5) * 14;
              setPenTitleOffset({ x, y });
            }}
            onMouseLeave={() => setPenTitleOffset({ x: 0, y: 0 })}
            data-cursor="3D STAGE"
            className="relative w-full min-h-[420px] sm:min-h-[560px] bg-[#101012] overflow-hidden"
          >
            <PenFightStageCanvas
              imageSrc={penFight.imageSrc}
              imageAlt={penFight.imageAlt}
            />

            {/* Measured dark gradient scrim for foreground typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/35 to-transparent"
            />

            {/* Overlapping Kinetic Title & CTA */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
              <div className="max-w-2xl">
                <h3
                  className="font-display font-var-condensed text-5xl sm:text-7xl lg:text-[6.5rem] uppercase leading-[0.85] tracking-[-0.03em] text-[#F1F0E9] transition-transform duration-200"
                  style={
                    prefersReduced
                      ? undefined
                      : {
                          transform: `perspective(900px) rotateX(${(
                            -penTitleOffset.y * 0.4
                          ).toFixed(2)}deg) rotateY(${(
                            penTitleOffset.x * 0.4
                          ).toFixed(2)}deg) translate3d(${penTitleOffset.x.toFixed(
                            1
                          )}px, ${penTitleOffset.y.toFixed(1)}px, 0)`,
                        }
                  }
                >
                  {penFight.title}
                </h3>

                <p className="mt-4 text-base sm:text-lg text-[#F1F0E9]/85 leading-relaxed max-w-xl">
                  {penFight.description}
                </p>
              </div>

              <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
                <MagneticButton
                  href={penFight.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 px-7 py-4 min-h-[48px] bg-[#D5FF3F] hover:bg-[#F1F0E9] text-[#090909] font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span data-magnetic="true" data-cursor="PLAY">
                    {penFight.actionLabel}
                  </span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </MagneticButton>

                <span className="font-mono-tech text-[11px] tracking-[0.14em] text-[#888888]">
                  MOVE CURSOR TO DISPLACE CLASSROOM SURFACE
                </span>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* PRODUCTIONS 002 & 003 — Horizontal Scroll Exhibition on Desktop, Spatial Stack on Mobile */}
      <div
        ref={horizontalWrapperRef}
        className="relative lg:min-h-screen flex items-center bg-[#090909] py-16 lg:py-0"
      >
        <div
          ref={horizontalTrackRef}
          className="w-full flex flex-col lg:flex-row gap-16 lg:gap-0 px-4 sm:px-8 lg:px-0"
        >
          {/* PANEL 002: THE NEXT FRAME */}
          <article
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setSlitPos(((e.clientX - r.left) / r.width) * 100);
            }}
            className="lg:w-screen lg:h-screen lg:shrink-0 flex items-center justify-center lg:px-16"
          >
            <div className="w-full max-w-[1380px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 relative aspect-[16/9] bg-[#101012] overflow-hidden">
                <img
                  src={nextFrame.imageSrc}
                  alt={nextFrame.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-80"
                />

                {/* Interactive Cobalt Slit Aperture Mask */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-200"
                  style={{
                    background: `linear-gradient(90deg, rgba(9,9,9,0.92) 0%, rgba(9,9,9,0.12) ${Math.max(
                      slitPos - 14,
                      0
                    )}%, rgba(68,75,255,0.18) ${slitPos}%, rgba(9,9,9,0.12) ${Math.min(
                      slitPos + 14,
                      100
                    )}%, rgba(9,9,9,0.92) 100%)`,
                  }}
                />

                <span className="absolute top-4 left-4 font-mono-tech text-xs tracking-[0.2em] text-[#444BFF]">
                  {nextFrame.number} · {nextFrame.status}
                </span>
              </div>

              <div className="lg:col-span-5">
                <p className="font-mono-tech text-xs tracking-[0.18em] text-[#444BFF]">
                  {nextFrame.category} · {nextFrame.wordplay}
                </p>

                <h3 className="mt-3 font-display font-var-condensed text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.88] text-[#F1F0E9]">
                  {nextFrame.title}
                </h3>

                <p className="mt-5 text-base sm:text-lg text-[#F1F0E9]/80 leading-relaxed">
                  {nextFrame.description}
                </p>

                <AnimatePresence>
                  {revealedIds[nextFrame.id] && (
                    <motion.p
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      className="mt-6 py-3 pl-4 border-l-2 border-[#444BFF] font-display text-xl text-[#F1F0E9]"
                    >
                      “{nextFrame.revealMessage}”
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="mt-8 flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => toggleReveal(nextFrame.id)}
                    data-magnetic="true"
                    data-cursor="PROBE"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[44px] bg-[#444BFF] hover:bg-[#F1F0E9] hover:text-[#090909] text-[#F1F0E9] font-mono-tech text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    {nextFrame.actionLabel}
                  </button>
                  <span className="hidden lg:inline-block font-mono-tech text-[11px] tracking-[0.14em] text-[#888888]">
                    KEEP SCROLLING →
                  </span>
                </div>
              </div>
            </div>
          </article>

          {/* PANEL 003: BEYOND THE FRAME */}
          <article className="lg:w-screen lg:h-screen lg:shrink-0 flex items-center justify-center lg:px-16">
            <div className="w-full max-w-[1380px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 relative aspect-[16/9] bg-[#101012] overflow-hidden">
                <img
                  src={beyondFrame.imageSrc}
                  alt={beyondFrame.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-65"
                />

                {/* Real-time Three.js refractive monolith overlay */}
                <BeyondFrame3D />

                <span className="pointer-events-none absolute top-4 left-4 font-mono-tech text-xs tracking-[0.2em] text-[#D5FF3F]">
                  {beyondFrame.number} · {beyondFrame.status}
                </span>
              </div>

              <div className="lg:col-span-5">
                <p className="font-mono-tech text-xs tracking-[0.18em] text-[#D5FF3F]">
                  {beyondFrame.category} · {beyondFrame.wordplay}
                </p>

                <h3 className="mt-3 font-display font-var-condensed text-5xl sm:text-6xl lg:text-7xl uppercase leading-[0.88] text-[#F1F0E9]">
                  {beyondFrame.title}
                </h3>

                <p className="mt-5 text-base sm:text-lg text-[#F1F0E9]/80 leading-relaxed">
                  {beyondFrame.description}
                </p>

                <AnimatePresence>
                  {revealedIds[beyondFrame.id] && (
                    <motion.p
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      className="mt-6 py-3 pl-4 border-l-2 border-[#D5FF3F] font-display text-xl text-[#D5FF3F]"
                    >
                      “{beyondFrame.revealMessage}”
                    </motion.p>
                  )}
                </AnimatePresence>

                <div className="mt-8 flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => toggleReveal(beyondFrame.id)}
                    data-magnetic="true"
                    data-cursor="CONCEPT"
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 min-h-[44px] border border-[#D5FF3F] text-[#D5FF3F] hover:bg-[#D5FF3F] hover:text-[#090909] font-mono-tech text-xs uppercase tracking-[0.18em] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    {beyondFrame.actionLabel}
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
