import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform, MotionValue } from 'framer-motion';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { STUDIO_COPY } from '../data/studioData';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  onOpenContact: () => void;
}

const SEVEN_SHARDS = [
  { label: '01', word: 'S E', color: '#D5FF3F' },
  { label: '02', word: 'V E', color: '#F1F0E9' },
  { label: '03', word: 'N', color: '#444BFF' },
  { label: '04', word: 'F R', color: '#D5FF3F' },
  { label: '05', word: 'A', color: '#F1F0E9' },
  { label: '06', word: 'M E', color: '#444BFF' },
  { label: '07', word: 'S', color: '#D5FF3F' },
];

const FooterFrameUnit: React.FC<{
  shard: (typeof SEVEN_SHARDS)[number];
  index: number;
  progress: MotionValue<number>;
  prefersReduced: boolean;
}> = ({ shard, index, progress, prefersReduced }) => {
  // Converge from 3D scattered orientation into a razor-sharp aligned 7-frame aperture
  const offsetFromCenter = index - 3;
  const spreadX = useTransform(progress, [0.05, 0.72], [offsetFromCenter * 28, 0]);
  const spreadY = useTransform(
    progress,
    [0.05, 0.72],
    [index % 2 === 0 ? -56 : 56, 0]
  );
  const rotateZ = useTransform(progress, [0.05, 0.72], [offsetFromCenter * 11, 0]);
  const rotateY = useTransform(progress, [0.05, 0.72], [offsetFromCenter * -18, 0]);
  const scale = useTransform(progress, [0.05, 0.72], [0.76, 1]);
  const opacity = useTransform(progress, [0.02, 0.52], [0.18, 1]);

  return (
    <motion.div
      style={
        prefersReduced
          ? undefined
          : {
              x: spreadX,
              y: spreadY,
              rotateZ,
              rotateY,
              scale,
              opacity,
              transformPerspective: 1100,
            }
      }
      className="relative aspect-[3/4] border border-white/20 bg-[#101012] p-3 sm:p-4 flex flex-col justify-between overflow-hidden group hover:border-[#D5FF3F] transition-colors"
    >
      <span
        className="font-mono-tech text-[10px] tracking-[0.18em]"
        style={{ color: shard.color }}
      >
        {shard.label}
      </span>

      <span className="font-display font-var-condensed text-2xl sm:text-4xl lg:text-5xl text-[#F1F0E9] tracking-tighter self-center">
        {shard.word}
      </span>

      <span
        className="h-[2px] w-full transition-transform duration-300 origin-left scale-x-50 group-hover:scale-x-100"
        style={{ backgroundColor: shard.color }}
      />
    </motion.div>
  );
};

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  onOpenContact,
}) => {
  const footerRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotionPreference();

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start 95%', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 22,
    mass: 0.35,
  });

  const headlineY = useTransform(smoothProgress, [0, 0.55], [48, 0]);
  const headlineScale = useTransform(smoothProgress, [0, 0.55], [0.94, 1]);
  const curtainLineScale = useTransform(smoothProgress, [0.48, 0.88], [0, 1]);
  const creditY = useTransform(smoothProgress, [0.55, 0.92], [28, 0]);
  const creditOpacity = useTransform(smoothProgress, [0.55, 0.92], [0.15, 1]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="footer"
      ref={footerRef}
      className="relative bg-[#090909] border-t border-white/10 pt-24 pb-12 px-4 sm:px-8 lg:px-12 overflow-hidden"
    >
      <div className="mx-auto max-w-[1480px]">
        {/* Scroll-Unfolding Headline */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: headlineY, scale: headlineScale, transformOrigin: 'left bottom' }
          }
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div>
            <span className="font-mono-tech text-xs tracking-[0.22em] text-[#444BFF]">
              06 · FINALE
            </span>
            <h2 className="mt-3 font-display font-var-condensed text-4xl sm:text-6xl lg:text-8xl uppercase leading-[0.88] tracking-[-0.03em] text-[#F1F0E9]">
              EVERYTHING STARTS
              <br />
              WITH AN <span className="text-[#D5FF3F]">IDEA.</span>
            </h2>
          </div>

          <p className="font-mono-tech text-xs tracking-[0.18em] text-[#888888] uppercase">
            WE THINK OUTSIDE THE BOX. THEN BUILD THE BOX.
          </p>
        </motion.div>

        {/* Scroll-Converging 7 Separate Geometric Frames */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 sm:gap-4">
          {SEVEN_SHARDS.map((shard, index) => (
            <FooterFrameUnit
              key={shard.label}
              shard={shard}
              index={index}
              progress={smoothProgress}
              prefersReduced={prefersReduced}
            />
          ))}
        </div>

        {/* Scroll-Drawn Aperture Divider */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReduced
              ? undefined
              : { scaleX: curtainLineScale, transformOrigin: 'left center' }
          }
          className="mt-16 h-[2px] w-full bg-gradient-to-r from-[#D5FF3F] via-[#444BFF] to-white/15"
        />

        {/* Digital End Credit + Navigation */}
        <motion.div
          style={
            prefersReduced
              ? undefined
              : { y: creditY, opacity: creditOpacity }
          }
          className="pt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end"
        >
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-xs tracking-[0.24em] text-[#888888]">
              {STUDIO_COPY.brandFull} · {STUDIO_COPY.tagline}
            </p>
            <p className="mt-2 font-display font-var-condensed text-5xl sm:text-7xl lg:text-8xl tracking-[-0.03em] text-[#F1F0E9] leading-[0.86]">
              CRAFTED BY <span className="text-[#D5FF3F]">MUKIL.</span>
            </p>
            <p className="mt-4 font-display font-var-expanded text-lg sm:text-2xl text-[#F1F0E9]/85 tracking-tight">
              A Little Madness by{' '}
              <span className="text-[#D5FF3F]">Mukil</span> and{' '}
              <span className="text-[#444BFF]">Vishva Dev</span>
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col lg:items-end gap-5">
            <div className="flex flex-wrap lg:justify-end items-center gap-x-8 gap-y-4">
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#888888] hover:text-[#F1F0E9] transition-colors cursor-pointer"
              >
                Studio
              </button>
              <button
                type="button"
                onClick={() => onNavigate('productions')}
                className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#888888] hover:text-[#F1F0E9] transition-colors cursor-pointer"
              >
                Productions
              </button>
              <button
                type="button"
                onClick={() => onNavigate('playground')}
                className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#888888] hover:text-[#F1F0E9] transition-colors cursor-pointer"
              >
                Playground
              </button>
              <button
                type="button"
                onClick={onOpenContact}
                className="font-mono-tech text-xs uppercase tracking-[0.18em] text-[#888888] hover:text-[#F1F0E9] transition-colors cursor-pointer"
              >
                Contact
              </button>
              <a
                href={STUDIO_COPY.penFightUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono-tech text-xs uppercase tracking-[0.18em] text-[#D5FF3F] hover:text-[#F1F0E9] transition-colors"
              >
                Play Pen Fight
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>

            <a
              href={`mailto:${STUDIO_COPY.contactEmail}`}
              className="font-mono-tech text-xs tracking-[0.16em] text-[#F1F0E9]/80 hover:text-[#D5FF3F] transition-colors"
            >
              {STUDIO_COPY.contactEmail}
            </a>
          </div>
        </motion.div>

        {/* Bottom Copyright & Top Trigger */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <p className="font-mono-tech text-[11px] tracking-[0.16em] text-[#888888]">
            © 2026 SEVENFRAMES STUDIOS
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            data-magnetic="true"
            className="inline-flex items-center gap-2 px-4 py-2 border border-white/15 hover:border-[#D5FF3F] font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#F1F0E9] hover:text-[#D5FF3F] transition-colors cursor-pointer"
          >
            BACK TO TOP
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
