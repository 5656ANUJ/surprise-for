'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Feather, Gamepad2, Heart } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';

interface HeadspaceCheckInProps {
  onReadNote: () => void;
  onSkipToHub: () => void;
}

export function HeadspaceCheckIn({ onReadNote, onSkipToHub }: HeadspaceCheckInProps) {
  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white/92 backdrop-blur-md rose-gold-foil-border p-6 sm:p-10 text-center space-y-6"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#dfd0ec] bg-gradient-to-br from-[#f8f2fc] to-[#fdf1f5] text-[#8d5c86]">
          <Feather className="h-5 w-5" />
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8f6c84]">
            A Gentle Pause Before You Continue
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#361f2b] [text-wrap:balance]">
            Headspace Check-In
          </h2>
        </div>

        <div className="mx-auto max-w-lg rounded-2xl border border-[#ebd7e2] bg-[#fcf6fa] px-5 py-5 sm:px-7 sm:py-6">
          <p className="font-display text-lg sm:text-xl font-medium leading-relaxed text-[#3f2433] [text-wrap:pretty]">
            “Please read this only when you are in a good, calm state of mind with no heavy emotions at all.”
          </p>
        </div>

        <p className="mx-auto max-w-md text-sm text-[#6d4f5f] leading-relaxed">
          There is no rush at all—your peace of mind always comes first. You can open the honest note
          right now or jump straight to your birthday wish and mini-games.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playChime(880);
              onReadNote();
            }}
            className="min-h-[48px] px-6 py-3 rounded-xl rose-gold-gradient text-sm font-medium text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-[0.98] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
          >
            <Heart className="h-4 w-4 shrink-0" />
            <span>I&apos;m in a Good State — Read Note</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playChime(740);
              onSkipToHub();
            }}
            className="min-h-[48px] px-5 py-3 rounded-xl border border-[#e4ccd6] bg-white text-sm font-medium text-[#5e4150] transition-all duration-150 hover:border-[#c98a82] hover:bg-[#fdf3f6] active:scale-[0.98] flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
          >
            <Gamepad2 className="h-4 w-4 shrink-0 text-[#b56674]" />
            <span>Skip to Games &amp; Wish for Now</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
