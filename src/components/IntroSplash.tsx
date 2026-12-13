import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface IntroSplashProps {
  skipLabel: string;
  onFinish: () => void;
}

export const IntroSplash: React.FC<IntroSplashProps> = ({ skipLabel, onFinish }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const durationMs = 10000; // 10-second FARAH3D cinematic logo intro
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
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#06060b]"
      role="dialog"
      aria-label="FARAH3D Intro"
    >
      {/* Ambient violet & emerald cinema glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: [0, 0.75, 0.55], scale: [0.7, 1.15, 1.05] }}
        transition={{ duration: 4.5, ease: 'easeOut' }}
        className="pointer-events-none absolute h-[520px] w-[520px] rounded-full bg-gradient-to-tr from-violet-700/35 via-emerald-500/20 to-amber-500/20 blur-[120px]"
      />

      {/* Horizontal anamorphic light beam */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: [0, 1.1, 0.9], opacity: [0, 0.8, 0.25] }}
        transition={{ duration: 3.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none absolute h-[2px] w-[78vw] max-w-4xl bg-gradient-to-r from-transparent via-amber-300/80 to-transparent"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        <motion.img
          src="/farah3d-intro.png"
          alt="FARAH3D Cinema"
          initial={{ opacity: 0, scale: 0.78, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
          className="block w-[min(92vw,1100px)] max-h-[72vh] object-contain drop-shadow-[0_0_42px_rgba(245,158,11,0.35)]"
        />
      </motion.div>

      <div className="absolute bottom-14 flex flex-col items-center gap-4 w-64">
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-violet-500 via-amber-400 to-emerald-400 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <button
          type="button"
          onClick={onFinish}
          className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white border border-white/15 hover:border-white/35 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          {skipLabel}
        </button>
      </div>
    </div>
  );
};
