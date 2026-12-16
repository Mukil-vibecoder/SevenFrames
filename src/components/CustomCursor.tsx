import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotionPreference } from '../hooks/useReducedMotionPreference';

interface CustomCursorProps {
  enabled: boolean;
}

export const CustomCursor: React.FC<CustomCursorProps> = ({ enabled }) => {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const echoRef = useRef<HTMLDivElement>(null);

  const [isTouch, setIsTouch] = useState(true);
  const [cursorLabel, setCursorLabel] = useState<string | null>(null);
  const [isInteractive, setIsInteractive] = useState(false);
  const prefersReduced = useReducedMotionPreference();

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  useEffect(() => {
    if (!enabled || isTouch || prefersReduced) return;

    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let rx = mx;
    let ry = my;
    let ex = mx;
    let ey = my;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const magnetic = target?.closest('[data-magnetic="true"]') as HTMLElement | null;
      const cursorEl = target?.closest('[data-cursor]') as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], input, textarea')
      );

      setIsInteractive(interactive);
      setCursorLabel(cursorEl?.getAttribute('data-cursor') ?? null);

      if (magnetic) {
        const rect = magnetic.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        mx = e.clientX + (cx - e.clientX) * 0.28;
        my = e.clientY + (cy - e.clientY) * 0.28;
      } else {
        mx = e.clientX;
        my = e.clientY;
      }
    };

    const tick = () => {
      rx += (mx - rx) * 0.22;
      ry += (my - ry) * 0.22;
      ex += (mx - ex) * 0.09;
      ey += (my - ey) * 0.09;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      if (echoRef.current) {
        echoRef.current.style.transform = `translate3d(${ex}px, ${ey}px, 0) translate(-50%, -50%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
    };
  }, [enabled, isTouch, prefersReduced]);

  if (!enabled || isTouch || prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Trailing cobalt echo */}
      <div
        ref={echoRef}
        className="fixed top-0 left-0 w-9 h-9 border border-[#444BFF]/55 transition-opacity duration-200"
        style={{ opacity: isInteractive ? 0.9 : 0.45 }}
      />

      {/* Primary interpolated frame ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center transition-[width,height,background-color,border-color] duration-200 border ${
          cursorLabel
            ? 'w-16 h-16 bg-[#D5FF3F] border-[#D5FF3F] text-[#090909]'
            : isInteractive
            ? 'w-11 h-11 border-[#D5FF3F] bg-[#D5FF3F]/10'
            : 'w-7 h-7 border-[#F1F0E9]/70'
        }`}
      >
        {cursorLabel && (
          <span className="font-mono-tech text-[9px] font-semibold tracking-[0.14em] uppercase">
            {cursorLabel}
          </span>
        )}
      </div>

      {/* Crisp center pixel */}
      {!cursorLabel && (
        <div
          ref={dotRef}
          className="fixed top-0 left-0 w-1.5 h-1.5 bg-[#D5FF3F]"
        />
      )}
    </div>
  );
};
