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

  const shiftLeft = useTransform(scrollYProgress, [0, 1], ['6%', '-18%']);
  const shiftRight = useTransform(scrollYProgress, [0, 1], ['-18%', '6%']);

  return (
    <section
      id="wordplay"
      ref={ref}
      className="relative py-20 sm:py-28 bg-[#D5FF3F] text-[#090909] overflow-hidden select-none"
    >
      {/* Top kinetic band */}
      <motion.div
        style={prefersReduced ? undefined : { x: shiftLeft }}
        className="whitespace-nowrap font-display font-var-condensed text-5xl sm:text-7xl lg:text-[7.5rem] uppercase leading-[0.9] tracking-[-0.03em]"
      >
        FRAME THE UNEXPECTED · LESS ORDINARY. MORE EXTRAORDINARY · PRESS PLAY ON THE IMPOSSIBLE ·
      </motion.div>

      {/* Mid cobalt contrast ribbon */}
      <div className="my-6 py-4 bg-[#090909] text-[#F1F0E9] overflow-hidden">
        <div className="animate-marquee-reverse whitespace-nowrap font-mono-tech text-xs sm:text-sm tracking-[0.24em] uppercase">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="pr-10">
              BUILT IN OUR IMAGINATION. RELEASED INTO YOURS. &nbsp;/&nbsp; THE ONLY LIMIT IS THE FRAME. &nbsp;/&nbsp;
            </span>
          ))}
        </div>
      </div>

      {/* Bottom counter-moving kinetic band */}
      <motion.div
        style={prefersReduced ? undefined : { x: shiftRight }}
        className="whitespace-nowrap font-display font-var-expanded text-4xl sm:text-6xl lg:text-7xl uppercase leading-[0.95] tracking-[-0.02em] text-[#090909]/85"
      >
        OUT OF FRAME. INTO PLAY. · WE THINK OUTSIDE THE BOX. THEN BUILD THE BOX. ·
      </motion.div>
    </section>
  );
};
