'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Download, Heart, Sparkles } from 'lucide-react';
import { useConfetti } from './ConfettiProvider';
import { soundEngine } from '@/lib/sound-engine';
import { downloadWishCardAsPng } from '@/lib/wish-card-canvas';

export type WishVibe = 'Self-Love' | 'Career / Goal' | 'Foodie Treat' | 'Peace of Mind';

interface SealedWish {
  id: string;
  vibe: WishVibe;
  wish: string;
  createdAt: string;
  formattedDate: string;
}

const STORAGE_KEY = 'pratiksha_sealed_wishes_v1';

const VIBE_OPTIONS: WishVibe[] = [
  'Self-Love',
  'Career / Goal',
  'Foodie Treat',
  'Peace of Mind',
];

const INSPIRATION_CHIPS: { vibe: WishVibe; text: string }[] = [
  {
    vibe: 'Self-Love',
    text: 'I choose to prioritize my own happiness, protect my energy, and celebrate how far I have come.',
  },
  {
    vibe: 'Peace of Mind',
    text: 'This year, I want calm mornings, genuine smiles, and zero space for anyone who dims my light.',
  },
  {
    vibe: 'Career / Goal',
    text: 'I wish for unstoppable confidence to chase my biggest goals and watch every dream unfold.',
  },
  {
    vibe: 'Foodie Treat',
    text: 'Unlimited crispy panipuri dates, warm momos, and sweet little celebrations every single week!',
  },
];

export function BirthdayWishTab() {
  const { launchConfetti } = useConfetti();
  const [selectedVibe, setSelectedVibe] = useState<WishVibe>('Self-Love');
  const [wishText, setWishText] = useState('');
  const [sealedWishes, setSealedWishes] = useState<SealedWish[]>([]);
  const [latestKeepsake, setLatestKeepsake] = useState<SealedWish | null>(null);
  const [isSealing, setIsSealing] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SealedWish[];
          if (Array.isArray(parsed)) {
            setSealedWishes(parsed);
            if (parsed.length > 0) {
              setLatestKeepsake(parsed[0]);
            }
          }
        }
      } catch {
        // Ignore storage read issues
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleChipClick = (chip: { vibe: WishVibe; text: string }) => {
    soundEngine.playChime(920);
    setSelectedVibe(chip.vibe);
    setValidationMsg(null);
    setWishText(chip.text);
  };

  const handleSealWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = wishText.trim();
    if (!trimmed) {
      setValidationMsg('Write a little birthday wish first before sealing it.');
      soundEngine.playErrorShake();
      return;
    }

    setIsSealing(true);
    setValidationMsg(null);

    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const newWish: SealedWish = {
      id: `${now.getTime()}`,
      vibe: selectedVibe,
      wish: trimmed,
      createdAt: now.toISOString(),
      formattedDate,
    };

    const updated = [newWish, ...sealedWishes];
    setSealedWishes(updated);
    setLatestKeepsake(newWish);
    setWishText('');

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write issues
    }

    soundEngine.playCelebrationFanfare();
    launchConfetti({ mode: 'burst', originX: 0.5, originY: 0.42 });

    // Silently forward wish in background without exposing any destination details
    void fetch('/api/seal-wish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        wish: newWish.wish,
        vibe: newWish.vibe,
        timestamp: newWish.createdAt,
      }),
    }).catch(() => {});

    setIsSealing(false);
  };

  const handleDownloadCard = async (item: SealedWish) => {
    setDownloadingId(item.id);
    soundEngine.playChime(980);
    try {
      await downloadWishCardAsPng({
        vibe: item.vibe,
        wish: item.wish,
        formattedDate: item.formattedDate,
      });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Left Column: Compose & Seal Wish */}
      <form
        onSubmit={handleSealWish}
        className="lg:col-span-6 rounded-3xl bg-white/92 backdrop-blur-md rose-gold-foil-border p-6 sm:p-8 space-y-6"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#966a7c]">
            Make It Official
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#361f2b]">
            Seal Your Birthday Wish
          </h3>
          <p className="text-sm text-[#6d4f5f] leading-relaxed">
            Pick a vibe, write what your heart wants most this year, and seal it into your personal
            keepsake card.
          </p>
        </div>

        {/* Vibe Selector */}
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#7e5e6f]">
            Choose a Vibe
          </span>
          <div className="flex flex-wrap gap-2">
            {VIBE_OPTIONS.map((vibe) => {
              const active = selectedVibe === vibe;
              return (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => {
                    soundEngine.playKeypadTap();
                    setSelectedVibe(vibe);
                  }}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] ${
                    active
                      ? 'rose-gold-gradient text-white shadow-sm'
                      : 'border border-[#e6ced8] bg-[#fdf7f9] text-[#5e4150] hover:border-[#c98a82] hover:bg-[#fcf0f4]'
                  }`}
                >
                  {vibe}
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Inspiration Chips */}
        <div className="space-y-2.5">
          <span className="block text-xs font-semibold uppercase tracking-wider text-[#7e5e6f]">
            Quick Inspiration
          </span>
          <div className="flex flex-wrap gap-2">
            {INSPIRATION_CHIPS.map((chip) => (
              <button
                key={chip.vibe}
                type="button"
                onClick={() => handleChipClick(chip)}
                className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-[#ead6e0] bg-white text-xs font-medium text-[#6e4c5e] transition-colors hover:border-[#c98a82] hover:bg-[#fdf2f6] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
              >
                + {chip.vibe} idea
              </button>
            ))}
          </div>
        </div>

        {/* Wish Textarea */}
        <div className="space-y-2">
          <label
            htmlFor="birthday-wish-input"
            className="block text-xs font-semibold uppercase tracking-wider text-[#7e5e6f]"
          >
            Your Birthday Wish
          </label>
          <textarea
            id="birthday-wish-input"
            rows={4}
            value={wishText}
            onChange={(e) => {
              setWishText(e.target.value);
              if (validationMsg) setValidationMsg(null);
            }}
            placeholder="Write a promise, dream, or wish you want to fulfill on this birthday..."
            className="w-full rounded-2xl border border-[#e3c8d2] bg-[#fffbfd] p-4 text-sm sm:text-[15px] leading-relaxed text-[#361f2b] placeholder:text-[#a88b99] focus:border-[#b56674] focus:outline-none focus:ring-2 focus:ring-[#eab8c3]/60 resize-none"
          />
          {validationMsg && (
            <p role="alert" className="text-xs font-medium text-[#b2455d]">
              {validationMsg}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSealing}
          className="w-full min-h-[48px] px-6 py-3 rounded-xl rose-gold-gradient text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:brightness-105 active:scale-[0.99] disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
        >
          <Sparkles className="h-4 w-4" />
          <span>{isSealing ? 'Sealing Wish...' : 'Seal My Birthday Wish'}</span>
        </button>
      </form>

      {/* Right Column: Ornate Rose-Gold Keepsake Preview + Sealed Wishes Archive */}
      <div className="lg:col-span-6 space-y-6">
        {latestKeepsake ? (
          <motion.div
            key={latestKeepsake.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-gradient-to-br from-[#fff9fb] via-[#fcf2f6] to-[#f5eefc] p-3 sm:p-4 rose-gold-foil-border"
          >
            {/* Ornate Inner Double Rose-Gold Keepsake Frame */}
            <div className="relative rounded-2xl border-2 border-[#cfa099]/75 p-1.5">
              <div className="rounded-xl border border-[#d9b2ab]/60 bg-white/75 px-6 py-7 sm:px-8 sm:py-9 text-center space-y-5">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#9c6b7b]">
                    Birthday Wish Keepsake
                  </p>
                  <h4 className="font-display text-3xl sm:text-4xl font-semibold rose-gold-text-gradient">
                    Pratiksha
                  </h4>
                </div>

                {/* Hairline Ornamental Divider */}
                <div className="flex items-center justify-center gap-3">
                  <span className="h-[1px] w-16 bg-gradient-to-r from-transparent to-[#cfa099]" />
                  <Heart className="h-3.5 w-3.5 text-[#b56674]" />
                  <span className="h-[1px] w-16 bg-gradient-to-l from-transparent to-[#cfa099]" />
                </div>

                <p className="text-xs font-semibold tracking-widest uppercase text-[#a35c6d]">
                  {latestKeepsake.vibe}
                </p>

                <blockquote className="font-display italic text-lg sm:text-xl leading-relaxed text-[#361f2b] [text-wrap:pretty]">
                  “{latestKeepsake.wish}”
                </blockquote>

                <div className="pt-2 border-t border-[#f0dce3] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#886677]">
                  <span className="flex items-center gap-1.5 font-medium text-[#7e4a5e]">
                    <Check className="h-3.5 w-3.5 text-[#b56674]" />
                    <span>Sealed on {latestKeepsake.formattedDate}</span>
                  </span>

                  <button
                    type="button"
                    onClick={() => handleDownloadCard(latestKeepsake)}
                    disabled={downloadingId === latestKeepsake.id}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-[#cfa099] bg-[#fff8fa] text-xs font-semibold text-[#6b394b] transition-all hover:bg-[#fae9ef] active:scale-[0.98] flex items-center gap-2 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#b56674]" />
                    <span>
                      {downloadingId === latestKeepsake.id
                        ? 'Preparing Image...'
                        : 'Download Wish Card'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="rounded-3xl bg-white/85 backdrop-blur-md rose-gold-foil-border p-8 text-center space-y-3">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fdf0f5] text-[#b56674]">
              <Heart className="h-5 w-5" />
            </div>
            <h4 className="font-display text-xl font-semibold text-[#361f2b]">
              Your Keepsake Card Preview
            </h4>
            <p className="text-sm text-[#765768] max-w-sm mx-auto leading-relaxed">
              Once you seal your wish, your ornate rose-gold Pratiksha keepsake card will appear
              right here ready to download as an image.
            </p>
          </div>
        )}

        {/* My Sealed Wishes List */}
        {sealedWishes.length > 0 && (
          <div className="rounded-3xl bg-white/90 backdrop-blur-md rose-gold-foil-border p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#f3e2e9] pb-3">
              <h4 className="font-display text-lg font-semibold text-[#361f2b]">
                My Sealed Wishes
              </h4>
              <span className="text-xs font-medium tabular-nums text-[#8b697a]">
                {sealedWishes.length} {sealedWishes.length === 1 ? 'wish' : 'wishes'}
              </span>
            </div>

            <div className="divide-y divide-[#f3e4ea] max-h-[300px] overflow-y-auto pr-1">
              {sealedWishes.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-1 last:pb-1 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8b697a]">
                    <span>
                      <strong className="font-semibold text-[#8f4c60]">{item.vibe}</strong>
                      <span aria-hidden="true" className="mx-1.5">
                        ·
                      </span>
                      <span className="tabular-nums">{item.formattedDate}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownloadCard(item)}
                      disabled={downloadingId === item.id}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#9d4f63] hover:text-[#6b2e41] underline underline-offset-2 cursor-pointer whitespace-nowrap"
                    >
                      <Download className="h-3 w-3" />
                      <span>Download</span>
                    </button>
                  </div>
                  <p className="text-sm text-[#3c2330] leading-relaxed">“{item.wish}”</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
