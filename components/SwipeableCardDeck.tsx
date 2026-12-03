'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, HeartHandshake, Sparkles } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';

export interface DeckCard {
  id: number;
  text: string;
}

interface SwipeableCardDeckProps {
  kicker: string;
  title: string;
  subtitle: string;
  cards: DeckCard[];
  variant?: 'birthday' | 'honest';
  completeLabel: string;
  onComplete: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
}

const SWIPE_CONFIDENCE_THRESHOLD = 55;

export function SwipeableCardDeck({
  kicker,
  title,
  subtitle,
  cards,
  variant = 'birthday',
  completeLabel,
  onComplete,
  secondaryActionLabel,
  onSecondaryAction,
}: SwipeableCardDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const total = cards.length;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === total - 1;

  const goTo = useCallback(
    (nextIdx: number) => {
      if (nextIdx < 0 || nextIdx >= total || nextIdx === currentIndex) return;
      setDirection(nextIdx > currentIndex ? 1 : -1);
      setCurrentIndex(nextIdx);
      soundEngine.playChime(variant === 'birthday' ? 880 + nextIdx * 45 : 740 + nextIdx * 40);
    },
    [currentIndex, total, variant]
  );

  const handleNext = useCallback(() => {
    if (!isLast) goTo(currentIndex + 1);
  }, [currentIndex, goTo, isLast]);

  const handlePrev = useCallback(() => {
    if (!isFirst) goTo(currentIndex - 1);
  }, [currentIndex, goTo, isFirst]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -SWIPE_CONFIDENCE_THRESHOLD || info.velocity.x < -380) {
      handleNext();
    } else if (info.offset.x > SWIPE_CONFIDENCE_THRESHOLD || info.velocity.x > 380) {
      handlePrev();
    }
  };

  const activeCard = cards[currentIndex];
  const isBirthday = variant === 'birthday';

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Section Header */}
      <div className="mb-6 sm:mb-8 text-center space-y-2">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#966a7c]">
          {kicker}
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#361f2b] [text-wrap:balance]">
          {title}
        </h2>
        <p className="mx-auto max-w-xl text-sm sm:text-[15px] text-[#6d4f5f] leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Stacked Deck Frame */}
      <div className="relative mx-auto max-w-2xl">
        {/* Subtle back layers for keepsake card-stack depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 -bottom-2.5 top-3 rounded-3xl border border-[#e6ced8] bg-[#faf2f7]/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 -bottom-4.5 top-5 rounded-3xl border border-[#ebdae3] bg-[#f5eef9]/70"
        />

        {/* Active Swipeable Card */}
        <div className="relative overflow-hidden rounded-3xl bg-white/94 backdrop-blur-md rose-gold-foil-border min-h-[290px] sm:min-h-[320px] flex flex-col justify-between">
          {/* Card Header Metadata (clean unboxed text) */}
          <div className="flex items-center justify-between px-6 pt-5 sm:px-9 sm:pt-7 border-b border-[#f3e3ea] pb-4 text-xs text-[#8d6b7c]">
            <span className="flex items-center gap-2 font-medium">
              {isBirthday ? (
                <Sparkles className="h-3.5 w-3.5 text-[#b56674]" />
              ) : (
                <HeartHandshake className="h-3.5 w-3.5 text-[#8a659e]" />
              )}
              <span>{isBirthday ? 'For Pratiksha' : "A Friend's Honest Note"}</span>
            </span>
            <span className="tabular-nums font-medium">
              Card {currentIndex + 1} of {total}
            </span>
          </div>

          {/* Draggable Prose Area */}
          <div className="relative flex-1 flex items-center px-6 py-7 sm:px-10 sm:py-9 overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activeCard.id}
                custom={direction}
                initial={{ opacity: 0, x: direction > 0 ? 48 : -48 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -48 : 48 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                className="w-full cursor-grab active:cursor-grabbing select-none touch-pan-y"
              >
                <p
                  className={`font-display text-center leading-relaxed text-[#361f2b] [text-wrap:pretty] ${
                    activeCard.text.length < 45
                      ? 'text-2xl sm:text-3xl font-semibold'
                      : 'text-lg sm:text-[22px] font-medium'
                  }`}
                >
                  “{activeCard.text}”
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Card Footer: Swipe Hint + Dots + Navigation */}
          <div className="px-5 pb-5 pt-3 sm:px-8 sm:pb-7 border-t border-[#f3e3ea] bg-[#fffbfc]/70 space-y-4">
            {/* Progress Dots */}
            <div className="flex items-center justify-center gap-2">
              {cards.map((card, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    aria-label={`Go to card ${idx + 1}`}
                    aria-current={active ? 'step' : undefined}
                    className="p-2 -m-1.5 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] rounded-full"
                  >
                    <span
                      className={`block h-2 rounded-full transition-all duration-200 ${
                        active
                          ? 'w-7 bg-[#b56674]'
                          : idx < currentIndex
                            ? 'w-2 bg-[#d6a2ad]'
                            : 'w-2 bg-[#e8d5de] hover:bg-[#d8b7c4]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Previous / Next Controls */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handlePrev}
                disabled={isFirst}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#e6ced8] bg-white text-sm font-medium text-[#5e4150] transition-all duration-150 hover:border-[#c98a82] hover:bg-[#fdf3f6] active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <span className="hidden sm:inline text-xs text-[#917282]">
                Swipe card or use arrows
              </span>

              {!isLast ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[44px] px-5 py-2 rounded-xl rose-gold-gradient text-sm font-medium text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-[0.98] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onComplete}
                  className="min-h-[44px] px-5 py-2 rounded-xl rose-gold-gradient text-sm font-medium text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-[0.98] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
                >
                  <span>{completeLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Optional Quick Skip Link */}
      {secondaryActionLabel && onSecondaryAction && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={onSecondaryAction}
            className="min-h-[44px] px-4 py-2 text-xs font-medium text-[#846474] underline underline-offset-4 decoration-[#d5b3c0] hover:text-[#361f2b] transition-colors cursor-pointer"
          >
            {secondaryActionLabel}
          </button>
        </div>
      )}
    </section>
  );
}
