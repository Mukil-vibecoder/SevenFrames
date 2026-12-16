import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Crosshair, MousePointer2, RotateCcw } from 'lucide-react';
import { FramePortalCanvas } from './FramePortalCanvas';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface PlaygroundSectionProps {
  cursorEnabled: boolean;
  onToggleCursor: () => void;
}

const GLITCH_SPECIMENS = [
  'OUT OF FRAME.',
  'INTO PLAY.',
  'NOT ANOTHER FRAMEWORK.',
  'PIXELS WITH A PURPOSE.',
];

const SCRAMBLE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&01';

const GlitchHeadline: React.FC<{ text: string }> = ({ text }) => {
  const [output, setOutput] = useState(text);
  const [active, setActive] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const prefersReduced = useReducedMotionPreference();

  const trigger = () => {
    if (prefersReduced) return;
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    setActive(true);
    let step = 0;

    intervalRef.current = window.setInterval(() => {
      setOutput(
        text
          .split('')
          .map((ch, idx) => {
            if (ch === ' ' || ch === '.') return ch;
            if (idx < step) return text[idx];
            return SCRAMBLE_ALPHABET[
              Math.floor(Math.random() * SCRAMBLE_ALPHABET.length)
            ];
          })
          .join('')
      );
      step += 0.65;
      if (step >= text.length) {
        if (intervalRef.current) window.clearInterval(intervalRef.current);
        setOutput(text);
        setActive(false);
      }
    }, 28);
  };

  return (
    <button
      type="button"
      onMouseEnter={trigger}
      onFocus={trigger}
      onClick={trigger}
      data-cursor="GLITCH"
      className={`group relative block text-left font-display font-var-condensed text-3xl sm:text-5xl lg:text-6xl uppercase tracking-[-0.02em] py-2 cursor-pointer transition-colors ${
        active ? 'glitch-active text-[#D5FF3F]' : 'text-[#F1F0E9] hover:text-[#D5FF3F]'
      }`}
    >
      {/* Chromatic RGB split layers during glitch */}
      {active && !prefersReduced && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 py-2 text-[#444BFF] translate-x-[4px] -translate-y-[2px] opacity-85 mix-blend-screen"
          >
            {output}
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 py-2 text-[#F1F0E9] -translate-x-[4px] translate-y-[2px] opacity-75"
          >
            {output}
          </span>
        </>
      )}
      <span className="relative z-10">{output}</span>
    </button>
  );
};

const HUNTER_TARGETS = [
  { id: 1, x: '10%', y: '25%' },
  { id: 2, x: '28%', y: '72%' },
  { id: 3, x: '46%', y: '20%' },
  { id: 4, x: '60%', y: '62%' },
  { id: 5, x: '75%', y: '28%' },
  { id: 6, x: '88%', y: '75%' },
  { id: 7, x: '92%', y: '20%' },
];

export const PlaygroundSection: React.FC<PlaygroundSectionProps> = ({
  cursorEnabled,
  onToggleCursor,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotionPreference();
  const [captured, setCaptured] = useState<number[]>([]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-reactive interactive grid transforms
  const gridSkew = useTransform(scrollYProgress, [0, 0.5, 1], [-12, 0, 12]);
  const gridRotate = useTransform(scrollYProgress, [0, 1], [-6, 8]);
  const gridScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.06, 0.94]);

  const handleCapture = (id: number) => {
    setCaptured((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <section
      id="playground"
      ref={sectionRef}
      className="relative py-24 sm:py-36 px-4 sm:px-8 lg:px-12 bg-[#090909] border-t border-white/10 overflow-hidden"
    >
      <div className="mx-auto max-w-[1480px]">
        {/* Section Header + Custom Cursor Lab Toggle */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-white/15">
          <div>
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#D5FF3F]">
              04 · EXPERIMENTAL PLAYGROUND
            </span>
            <h2 className="mt-3 font-display font-var-condensed text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.9] text-[#F1F0E9]">
              A LITTLE ROOM
              <br />
              FOR <span className="text-[#D5FF3F]">EXPERIMENTS.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onToggleCursor}
              data-magnetic="true"
              aria-pressed={cursorEnabled}
              className={`inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] font-mono-tech text-xs uppercase tracking-[0.16em] transition-colors cursor-pointer whitespace-nowrap ${
                cursorEnabled
                  ? 'bg-[#D5FF3F] text-[#090909] font-semibold'
                  : 'border border-white/25 text-[#F1F0E9] hover:border-[#D5FF3F]'
              }`}
            >
              {cursorEnabled ? (
                <Crosshair className="w-4 h-4" aria-hidden="true" />
              ) : (
                <MousePointer2 className="w-4 h-4" aria-hidden="true" />
              )}
              {cursorEnabled ? 'Custom Cursor: ON' : 'Custom Cursor: OFF'}
            </button>
          </div>
        </div>

        {/* Experiment 1 & 2: 3D Frame Portal + Glitch Typography Wall (Split Canvas, No Cards) */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* 3D WebGL Frame Portal */}
          <div className="lg:col-span-6 relative bg-[#101012] overflow-hidden">
            <FramePortalCanvas />
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between font-mono-tech text-[11px] tracking-[0.16em] text-[#F1F0E9]/85">
              <span>FRAME PORTAL · WEBGL DEPTH</span>
              <span className="text-[#D5FF3F]">MOVE POINTER INSIDE</span>
            </div>
          </div>

          {/* Glitch Typography Interactive Specimen */}
          <div className="lg:col-span-6 lg:pl-6">
            <p className="font-mono-tech text-xs tracking-[0.18em] text-[#444BFF] mb-4">
              CHROMATIC DISTORTION · HOVER OR TAP WORDS
            </p>
            <div className="divide-y divide-white/10 border-y border-white/10">
              {GLITCH_SPECIMENS.map((phrase) => (
                <GlitchHeadline key={phrase} text={phrase} />
              ))}
            </div>
            <p className="mt-5 text-sm text-[#888888]">
              We think outside the box. Then build the box. Move across the
              portal or trigger chromatic splits above.
            </p>
          </div>
        </div>

        {/* Experiment 3 & 4: Scroll-Reactive Interactive Grid + 7-Frame Hunter */}
        <div className="mt-20 pt-12 border-t border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <span className="font-mono-tech text-xs tracking-[0.18em] text-[#D5FF3F]">
                SCROLL-REACTIVE GEOMETRY × FRAME HUNTER
              </span>
              <p className="mt-1 text-sm text-[#888888]">
                The grid warps with your scroll velocity. Capture all 7 live
                frame nodes inside it.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span className="font-mono-tech text-xs tracking-[0.18em] text-[#F1F0E9]">
                {captured.length} / 7 CAPTURED
              </span>
              {captured.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCaptured([])}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/15 hover:border-[#D5FF3F] font-mono-tech text-xs text-[#888888] hover:text-[#F1F0E9] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset
                </button>
              )}
            </div>
          </div>

          <div className="relative h-64 sm:h-80 w-full bg-[#101012] overflow-hidden">
            {/* Scroll-Reactive Distorting Grid */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReduced
                  ? undefined
                  : {
                      skewX: gridSkew,
                      rotate: gridRotate,
                      scale: gridScale,
                    }
              }
              className="pointer-events-none absolute -inset-12 opacity-45"
            >
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <pattern
                    id="expGrid"
                    width="56"
                    height="56"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 56 0 L 0 0 0 56"
                      fill="none"
                      stroke="rgba(68, 75, 255, 0.5)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#expGrid)" />
              </svg>
            </motion.div>

            {/* 7 Interactive Frame Targets */}
            {HUNTER_TARGETS.map((target) => {
              const isCaptured = captured.includes(target.id);
              return (
                <motion.button
                  key={target.id}
                  type="button"
                  onClick={() => handleCapture(target.id)}
                  data-cursor={isCaptured ? 'LOCKED' : 'CATCH'}
                  aria-label={`Capture frame ${target.id}`}
                  animate={
                    prefersReduced || isCaptured
                      ? undefined
                      : { y: [0, -8, 0] }
                  }
                  transition={{
                    duration: 2.6 + target.id * 0.25,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ left: target.x, top: target.y }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center border transition-all cursor-pointer ${
                    isCaptured
                      ? 'bg-[#D5FF3F] border-[#D5FF3F] text-[#090909] scale-105'
                      : 'bg-[#090909]/80 border-[#F1F0E9]/45 text-[#F1F0E9] hover:border-[#D5FF3F] hover:scale-110'
                  }`}
                >
                  <span className="font-mono-tech text-[11px] font-semibold">
                    {isCaptured ? '✓' : `0${target.id}`}
                  </span>
                </motion.button>
              );
            })}

            {captured.length === 7 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center"
              >
                <span className="px-4 py-1.5 bg-[#D5FF3F] text-[#090909] font-mono-tech text-xs font-semibold tracking-[0.18em]">
                  ALL SEVEN FRAMES LOCKED · REALITY REFRAMED
                </span>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
