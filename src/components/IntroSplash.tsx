import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { FarahLogo } from './FarahLogo';

interface IntroSplashProps {
  skipLabel: string;
  onFinish: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ skipLabel, onFinish }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const durationMs = 10000; // Keep the existing 10-second intro duration
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);
      if (elapsed >= durationMs) {
        clearInterval(interval);
        onFinish();
      }
    }, 50);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') {
        onFinish();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      clearInterval(interval);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onFinish]);

  return (
    <div
      className="majorelle-splash fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#070B26]"
      role="dialog"
      aria-label="FARAH3D — Jardin Majorelle Intro"
    >
      <img
        src="/redesign/splash.webp"
        alt=""
        aria-hidden="true"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(48% 38% at 50% 42%, rgba(242,160,61,0.22) 0%, transparent 70%), linear-gradient(180deg, rgba(7,11,38,0.25) 0%, rgba(7,11,38,0.78) 70%, rgba(7,11,38,0.96) 100%)',
        }}
      />
      <div className="majorelle-grain pointer-events-none absolute inset-0" />

      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        <div className="mb-7 flex h-32 w-32 items-center justify-center rounded-[2.4rem] majorelle-glass">
          <img
            src="/redesign/logo.webp"
            alt=""
            width={104}
            height={104}
            className="h-26 w-26 drop-shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
            style={{ width: 104, height: 104 }}
          />
        </div>
        <FarahLogo size="lg" showTagline />
        <p className="mt-6 max-w-xs text-sm leading-relaxed text-[#F6EBD8]/75">
          Nuit bleue sur les arches de Majorelle — lanternes de safran, cactus et terre cuite.
        </p>
      </motion.div>

      <div className="absolute bottom-12 z-10 flex w-72 flex-col items-center gap-4">
        <div className="majorelle-glass h-2 w-full overflow-hidden rounded-full px-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#D9694A] via-[#F2A03D] to-[#FFD98A] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onFinish}
          className="majorelle-focus min-h-11 rounded-full border border-[#F2A03D]/45 bg-[#070B26]/55 px-6 py-2.5 text-xs font-semibold tracking-[0.18em] text-[#F6EBD8] backdrop-blur-md transition-colors hover:border-[#FFD98A] hover:text-[#FFD98A] cursor-pointer whitespace-nowrap"
        >
          {skipLabel}
        </button>
      </div>
    </div>
  );
};
