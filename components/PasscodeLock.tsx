'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Delete, Heart, Lock, RotateCcw } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';

interface PasscodeLockProps {
  onUnlock: () => void;
}

const SECRET_CODE = '04122006';

export function PasscodeLock({ onUnlock }: PasscodeLockProps) {
  const [digits, setDigits] = useState<string>('');
  const [isShaking, setIsShaking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (isUnlocking || isShaking) return;
      if (digits.length >= 8) return;

      soundEngine.playKeypadTap();
      setErrorMessage(null);
      const next = digits + digit;
      setDigits(next);

      if (next.length === 8) {
        if (next === SECRET_CODE) {
          setIsUnlocking(true);
          window.setTimeout(() => {
            onUnlock();
          }, 260);
        } else {
          soundEngine.playErrorShake();
          setIsShaking(true);
          setErrorMessage('Not quite that date — try her birthday.');
          window.setTimeout(() => {
            setIsShaking(false);
            setDigits('');
          }, 520);
        }
      }
    },
    [digits, isShaking, isUnlocking, onUnlock]
  );

  const handleBackspace = useCallback(() => {
    if (isUnlocking || isShaking || digits.length === 0) return;
    soundEngine.playKeypadTap();
    setErrorMessage(null);
    setDigits((prev) => prev.slice(0, -1));
  }, [digits.length, isShaking, isUnlocking]);

  const handleClear = useCallback(() => {
    if (isUnlocking || isShaking || digits.length === 0) return;
    soundEngine.playKeypadTap();
    setErrorMessage(null);
    setDigits('');
  }, [digits.length, isShaking, isUnlocking]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        e.preventDefault();
        handleClear();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, handleClear]);

  const renderSlot = (index: number, placeholder: string) => {
    const char = digits[index];
    const isActive = index === digits.length && !isUnlocking;
    return (
      <div
        key={index}
        className={`flex h-11 w-9 sm:h-12 sm:w-10 items-center justify-center rounded-xl border text-base sm:text-lg font-semibold tabular-nums transition-all duration-150 ${
          char
            ? 'border-[#b56674] bg-[#fdf2f5] text-[#361f2b] shadow-sm'
            : isActive
              ? 'border-[#c98a82] bg-white ring-2 ring-[#e8b4be]/55 text-[#9a7886]'
              : 'border-[#e8d5dc] bg-white/75 text-[#b59aa6]'
        }`}
      >
        {char ? char : <span className="text-xs font-normal tracking-normal">{placeholder}</span>}
      </div>
    );
  };

  return (
    <main className="relative flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-4xl"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 overflow-hidden rounded-3xl bg-white/88 backdrop-blur-md rose-gold-foil-border">
          {/* Editorial Left Sanctuary Panel */}
          <div className="relative flex flex-col justify-between bg-gradient-to-br from-[#fdf1f5] via-[#faf2fa] to-[#f4ecfa] p-6 sm:p-9 lg:col-span-5 lg:border-r lg:border-[#e6cfd8]/70">
            <div className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#dfb7c2] bg-white/80 text-[#b56674]">
                <Lock className="h-5 w-5" />
              </div>

              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#966a7c]">
                For Pratiksha · 04 December
              </p>

              <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-[#361f2b] [text-wrap:balance]">
                A Secret Surprise for Pratiksha
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#6b4d5d]">
                A quiet little corner made just for you—filled with heartfelt words, warm wishes,
                and your favourite treats. Enter your special date to step inside.
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#e5ced7]/80 flex items-center gap-2.5 text-xs text-[#836272]">
              <Heart className="h-3.5 w-3.5 text-[#b56674] shrink-0" />
              <span>Use the keypad or your keyboard numbers to unlock</span>
            </div>
          </div>

          {/* Interactive Passcode Panel */}
          <div className="flex flex-col items-center justify-center p-6 sm:p-9 lg:col-span-7">
            <div className="w-full max-w-sm">
              <div className="mb-2 flex items-center justify-between text-xs text-[#876778]">
                <span>Enter Birthdate</span>
                <span className="tabular-nums">DD / MM / YYYY</span>
              </div>

              {/* 8-Digit Formatted Input Slots */}
              <motion.div
                animate={isShaking ? { x: [-9, 9, -7, 7, -4, 4, 0] } : { x: 0 }}
                transition={{ duration: 0.42 }}
                aria-label="8-digit birthdate passcode"
                className="flex items-center justify-center gap-1.5 sm:gap-2 py-2"
              >
                <div className="flex items-center gap-1">
                  {renderSlot(0, 'D')}
                  {renderSlot(1, 'D')}
                </div>
                <span aria-hidden="true" className="text-sm font-medium text-[#b896a4] px-0.5">
                  /
                </span>
                <div className="flex items-center gap-1">
                  {renderSlot(2, 'M')}
                  {renderSlot(3, 'M')}
                </div>
                <span aria-hidden="true" className="text-sm font-medium text-[#b896a4] px-0.5">
                  /
                </span>
                <div className="flex items-center gap-1">
                  {renderSlot(4, 'Y')}
                  {renderSlot(5, 'Y')}
                  {renderSlot(6, 'Y')}
                  {renderSlot(7, 'Y')}
                </div>
              </motion.div>

              {/* Feedback Line */}
              <div className="min-h-[24px] mt-1 mb-4 text-center">
                {errorMessage ? (
                  <p role="alert" className="text-xs font-medium text-[#b2455d]">
                    {errorMessage}
                  </p>
                ) : isUnlocking ? (
                  <p className="text-xs font-medium text-[#8e4c63]">
                    Opening your surprise...
                  </p>
                ) : (
                  <p className="text-xs text-[#917282]">
                    {digits.length}/8 digits entered
                  </p>
                )}
              </div>

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleDigit(num)}
                    className="h-12 sm:h-13 rounded-2xl border border-[#ead6de] bg-[#fffafb] text-lg font-semibold tabular-nums text-[#361f2b] shadow-[0_2px_8px_-4px_rgba(110,53,82,0.18)] transition-all duration-150 hover:border-[#c98a82] hover:bg-[#fdf1f5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] cursor-pointer"
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={handleClear}
                  disabled={digits.length === 0 || isUnlocking}
                  aria-label="Clear passcode"
                  className="h-12 sm:h-13 rounded-2xl border border-[#ead6de] bg-[#faf4f9] text-xs font-medium text-[#755666] transition-all duration-150 hover:border-[#c98a82] hover:text-[#361f2b] active:scale-95 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDigit('0')}
                  className="h-12 sm:h-13 rounded-2xl border border-[#ead6de] bg-[#fffafb] text-lg font-semibold tabular-nums text-[#361f2b] shadow-[0_2px_8px_-4px_rgba(110,53,82,0.18)] transition-all duration-150 hover:border-[#c98a82] hover:bg-[#fdf1f5] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] cursor-pointer"
                >
                  0
                </button>

                <button
                  type="button"
                  onClick={handleBackspace}
                  disabled={digits.length === 0 || isUnlocking}
                  aria-label="Backspace"
                  className="h-12 sm:h-13 rounded-2xl border border-[#ead6de] bg-[#faf4f9] text-xs font-medium text-[#755666] transition-all duration-150 hover:border-[#c98a82] hover:text-[#361f2b] active:scale-95 disabled:opacity-45 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Delete className="h-4 w-4" />
                  <span>Del</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
