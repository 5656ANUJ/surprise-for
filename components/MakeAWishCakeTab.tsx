'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Flame, RotateCcw, Sparkles } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';
import { useConfetti } from './ConfettiProvider';

const CANDLE_COLORS = [
  'from-[#f6bfd0] to-[#df8da6]',
  'from-[#dfd0f8] to-[#b89de9]',
  'from-[#f4d7c4] to-[#d99d8b]',
  'from-[#f7cbdc] to-[#d688a2]',
  'from-[#e6d7fa] to-[#b496e4]',
];

export function MakeAWishCakeTab() {
  const { launchConfetti } = useConfetti();
  const [litCandles, setLitCandles] = useState<boolean[]>([true, true, true, true, true]);
  const [smokeTriggers, setSmokeTriggers] = useState<number[]>([0, 0, 0, 0, 0]);

  const remaining = litCandles.filter(Boolean).length;
  const allBlownOut = remaining === 0;

  const handleBlowCandle = (idx: number) => {
    if (!litCandles[idx]) return;

    soundEngine.playBlowOut();

    const next = [...litCandles];
    next[idx] = false;
    setLitCandles(next);

    setSmokeTriggers((prev) => {
      const copy = [...prev];
      copy[idx] = copy[idx] + 1;
      return copy;
    });

    if (next.every((lit) => !lit)) {
      window.setTimeout(() => {
        soundEngine.playCelebrationFanfare();
        launchConfetti({ mode: 'shower' });
      }, 220);
    }
  };

  const handleRelight = () => {
    soundEngine.playUnlockSparkle();
    setLitCandles([true, true, true, true, true]);
    setSmokeTriggers([0, 0, 0, 0, 0]);
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl bg-white/92 backdrop-blur-md rose-gold-foil-border p-6 sm:p-10 text-center space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#966a7c]">
          Close Your Eyes &amp; Make a Wish
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#361f2b]">
          Make a Wish Cake
        </h3>
        <p className="mx-auto max-w-md text-sm sm:text-[15px] text-[#6d4f5f]">
          {allBlownOut
            ? 'All 5 candles are blown out! May every dream you held in your heart come true.'
            : `Tap each glowing candle to blow it out (${remaining} of 5 remaining).`}
        </p>
      </div>

      {/* Cute Pastel Layered Birthday Cake */}
      <div className="relative mx-auto flex flex-col items-center pt-12 pb-4 select-none">
        {/* 5 Interactive Candles Row */}
        <div className="relative z-10 flex items-end justify-center gap-4 sm:gap-7 -mb-1">
          {litCandles.map((isLit, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleBlowCandle(idx)}
              disabled={!isLit}
              aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
              className="group relative flex flex-col items-center justify-end min-w-[44px] pt-10 cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] rounded-xl"
            >
              {/* Flickering Flame + Soft Glow */}
              {isLit && (
                <>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1 left-1/2 h-11 w-11 rounded-full bg-[#ffd699]/60 blur-md animate-candle-glow"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-2.5 left-1/2 h-7 w-4 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-[#ff944d] via-[#ffd36b] to-[#fff7cf] shadow-[0_0_12px_rgba(255,190,100,0.85)] animate-candle-flicker"
                  >
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-2.5 w-1.5 rounded-full bg-[#fffbe8]" />
                  </span>
                </>
              )}

              {/* Rising Smoke Puff when blown out */}
              {!isLit && smokeTriggers[idx] > 0 && (
                <span
                  key={smokeTriggers[idx]}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-1/2 h-5 w-5 rounded-full bg-[#cdb7c4]/65 blur-[2px] animate-smoke-rise"
                />
              )}

              {/* Wick */}
              <span className="h-2.5 w-[2px] rounded-full bg-[#5b3d4a]" />

              {/* Striped Pastel Candle Body */}
              <span
                className={`h-14 sm:h-16 w-4 rounded-t-md bg-gradient-to-b ${CANDLE_COLORS[idx]} border border-white/60 shadow-sm transition-transform duration-150 group-hover:scale-105`}
              />
            </button>
          ))}
        </div>

        {/* Top Tier */}
        <div className="relative w-52 sm:w-64 h-16 rounded-t-2xl bg-gradient-to-b from-[#fde4ec] to-[#f8cedc] border border-[#e8b4c4] shadow-inner overflow-hidden">
          {/* Scalloped Vanilla Icing Drip */}
          <div className="flex">
            {Array.from({ length: 8 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 h-5 rounded-b-full bg-[#fff8fa] border-b border-[#f0d2dc]"
              />
            ))}
          </div>
          {/* Tiny Pearl Sprinkles */}
          <div className="mt-3 flex justify-around px-4">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d298a8]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#bfa4e8]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#e3c297]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#d298a8]" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#bfa4e8]" />
          </div>
        </div>

        {/* Bottom Tier */}
        <div className="relative w-68 sm:w-84 h-22 rounded-t-xl rounded-b-lg bg-gradient-to-b from-[#f0e4fb] to-[#e1cff6] border border-[#cfb7ec] shadow-sm overflow-hidden">
          <div className="flex">
            {Array.from({ length: 10 }).map((_, i) => (
              <span
                key={i}
                className="flex-1 h-5 rounded-b-full bg-[#fff9fc] border-b border-[#e5d5f2]"
              />
            ))}
          </div>
          <div className="mt-4 flex items-center justify-center">
            <span className="font-display italic text-sm sm:text-base font-semibold text-[#77486f]">
              Happy Birthday Pratiksha
            </span>
          </div>
        </div>

        {/* Rose-Gold Cake Stand */}
        <div className="w-76 sm:w-92 h-3.5 rounded-full bg-gradient-to-r from-[#d8a299] via-[#f1d1c8] to-[#c78687] shadow-md" />
        <div className="w-20 h-4 bg-gradient-to-b from-[#c78687] to-[#b57078] rounded-b-lg" />
        <div className="w-36 h-2.5 rounded-full bg-gradient-to-r from-[#cfa099] via-[#f0cec5] to-[#c78687] shadow-sm" />
      </div>

      {/* Celebration Banner or Hint */}
      {allBlownOut ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-md rounded-2xl border border-[#e7c5d0] bg-[#fdf3f7] px-6 py-5 space-y-4"
        >
          <div className="flex items-center justify-center gap-2 text-[#9f4f63] font-display text-xl font-semibold">
            <Sparkles className="h-5 w-5" />
            <span>Happy Birthday, Pratiksha!</span>
          </div>
          <p className="text-sm text-[#6b4d5d]">
            Here is to a bright, peaceful, unstoppable new chapter filled with laughter and love.
          </p>
          <button
            type="button"
            onClick={handleRelight}
            className="min-h-[44px] px-5 py-2 rounded-xl border border-[#dfb7c2] bg-white text-xs font-semibold text-[#5e4150] hover:bg-[#fdf1f5] inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Relight Candles</span>
          </button>
        </motion.div>
      ) : (
        <div className="flex items-center justify-center gap-2 text-xs text-[#8a6a7b]">
          <Flame className="h-3.5 w-3.5 text-[#d9845b]" />
          <span>Tip: Tap the glowing flames one by one</span>
        </div>
      )}
    </div>
  );
}
