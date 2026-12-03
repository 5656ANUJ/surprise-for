'use client';

import React, { useState } from 'react';
import { Cake, Gift, Sparkles, UtensilsCrossed } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';
import { BirthdayWishTab } from './BirthdayWishTab';
import { PanipuriCatcherTab } from './PanipuriCatcherTab';
import { TreatSpinnerTab } from './TreatSpinnerTab';
import { MakeAWishCakeTab } from './MakeAWishCakeTab';

type HubTab = 'wish' | 'catcher' | 'spinner' | 'cake';

const TABS: { id: HubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'wish', label: 'Birthday Wish', icon: Sparkles },
  { id: 'catcher', label: 'Panipuri Catcher', icon: UtensilsCrossed },
  { id: 'spinner', label: 'Treat Spinner', icon: Gift },
  { id: 'cake', label: 'Make a Wish Cake', icon: Cake },
];

export function ActivitiesHub() {
  const [activeTab, setActiveTab] = useState<HubTab>('wish');

  const handleTabChange = (tab: HubTab) => {
    if (tab === activeTab) return;
    soundEngine.playKeypadTap();
    setActiveTab(tab);
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-6 sm:space-y-8">
      {/* Hub Header */}
      <div className="text-center space-y-2">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#966a7c]">
          Celebrate &amp; Play · Pratiksha&apos;s Birthday
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#361f2b] [text-wrap:balance]">
          Birthday Wishes &amp; Foodie Fun
        </h2>
        <p className="mx-auto max-w-xl text-sm sm:text-[15px] text-[#6d4f5f]">
          Seal a birthday wish into a keepsake card, catch falling street-food favourites, spin for
          your treat, and blow out your candles.
        </p>
      </div>

      {/* 4-Tab Segmented Switcher */}
      <div
        role="tablist"
        aria-label="Birthday activities and mini-games"
        className="mx-auto flex max-w-2xl items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#e6ced8] bg-white/85 p-1.5 backdrop-blur-md shadow-xs"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleTabChange(tab.id)}
              className={`flex-1 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] ${
                isActive
                  ? 'rose-gold-gradient text-white shadow-sm'
                  : 'text-[#624454] hover:bg-[#fdf2f6] hover:text-[#361f2b]'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div role="tabpanel" className="min-h-[420px]">
        {activeTab === 'wish' && <BirthdayWishTab />}
        {activeTab === 'catcher' && <PanipuriCatcherTab />}
        {activeTab === 'spinner' && <TreatSpinnerTab />}
        {activeTab === 'cake' && <MakeAWishCakeTab />}
      </div>
    </section>
  );
}
