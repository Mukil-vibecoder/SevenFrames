import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

export const WordplayStrip: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotionPreference();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const shiftLeft = useTransform(scrollYProgress, [0, 1], ['8%', '-22%']);
  const shiftRight = useTransform(scrollYProgress, [0, 1], ['-22%', '8%']);
  const clipInset = useTransform(
    scrollYProgress,
    [0.05, 0.35],
    ['inset(0% 5% 0% 5%)', 'inset(0% 0% 0% 0%)']
  );

  return (
    <motion.section
      id="wordplay"
      ref={ref}
      style={prefersReduced ? undefined : { clipPath: clipInset }}
      className="relative py-20 sm:py-28 bg-[#D5FF3F] text-[#090909] overflow-hidden select-none"
    >
      {/* Top kinetic band */}
      <motion.div
        style={prefersReduced ? undefined : { x: shiftLeft }}
        className="whitespace-nowrap font-display font-var-condensed text-5xl sm:text-7xl lg:text-[7.5rem] uppercase leading-[0.9] tracking-[-0.03em]"
      >
        FRAME THE UNEXPECTED · PIXELS WITH A PURPOSE · IDEAS DON&apos;T SIT STILL ·
      </motion.div>

      {/* Mid contrast ribbon */}
      <div className="my-6 py-4 bg-[#090909] text-[#F1F0E9] overflow-hidden">
        <div className="animate-marquee-reverse whitespace-nowrap font-mono-tech text-xs sm:text-sm tracking-[0.24em] uppercase">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="pr-10">
              LESS ORDINARY. MORE EXTRAORDINARY. &nbsp;/&nbsp; NOT ANOTHER FRAMEWORK. &nbsp;/&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Bottom counter-moving kinetic band */}
      <motion.div
        style={prefersReduced ? undefined : { x: shiftRight }}
        className="whitespace-nowrap font-display font-var-expanded text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.95] tracking-[-0.02em] text-[#090909]/85"
      >
        BUILT IN OUR IMAGINATION. RELEASED INTO YOURS. · PRESS PLAY ON THE IMPOSSIBLE. ·
      </motion.div>
    </motion.section>
  );
};
