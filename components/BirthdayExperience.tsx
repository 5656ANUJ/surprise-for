'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';
import { useConfetti } from './ConfettiProvider';
import { FloatingBalloons } from './FloatingBalloons';
import { PasscodeLock } from './PasscodeLock';
import { DeckCard, SwipeableCardDeck } from './SwipeableCardDeck';
import { HeadspaceCheckIn } from './HeadspaceCheckIn';
import { ActivitiesHub } from './ActivitiesHub';

type Stage = 'LOCKED' | 'MESSAGES' | 'CHECKIN' | 'HONEST_NOTE' | 'HUB';

const HEARTFELT_BIRTHDAY_CARDS: DeckCard[] = [
  {
    id: 1,
    text: 'Happy, happy birthday dear.',
  },
  {
    id: 2,
    text: 'I know the last few months have been terrible for you and you suffered a lot—and I know I played a part in hurting you too, which I’m really sorry for.',
  },
  {
    id: 3,
    text: 'I just pray to God that from today onwards, nothing bad happens to you and you get all the happiness, joy, and good vibes in your life.',
  },
  {
    id: 4,
    text: "Having you in my life really means a lot to me. Please, please focus on yourself now. Don't let anyone hurt your feelings anymore, and stop caring so much about things that just bring you down.",
  },
  {
    id: 5,
    text: "You’ve already invested so much of your time and life on other people, now it's finally time to focus on the most important one—you. Once again, happy birthday. May this year bring you all the happiness and success.",
  },
];

const HONEST_NOTE_CARDS: DeckCard[] = [
  {
    id: 1,
    text: 'Stop underestimating yourself. You are capable of so much more than you give yourself credit for—start focusing on yourself and stop wasting energy on things that make no sense.',
  },
  {
    id: 2,
    text: 'Change your attitude toward life and build unshakeable resilience. Listen to everyone politely, filter the noise, and ultimately do whatever your heart truly wants.',
  },
  {
    id: 3,
    text: "Leave past people and past things behind. Holding onto them will only keep making you feel guilty for things you don't deserve—walk away from them.",
  },
  {
    id: 4,
    text: 'Learn to identify real people and real friends—the ones who genuinely want to see you grow, smile, and win without hidden motives.',
  },
  {
    id: 5,
    text: 'Most importantly: handle and control your feelings. Never hand the remote control of your emotions to anyone else. I am not one to lecture you, but as a friend, I shared what I noticed.',
  },
];

export function BirthdayExperience() {
  const { launchConfetti } = useConfetti();
  const [stage, setStage] = useState<Stage>('LOCKED');
  const [musicOn, setMusicOn] = useState(false);
  const [noteApproved, setNoteApproved] = useState(false);

  const isUnlocked = stage !== 'LOCKED';

  const handleUnlock = () => {
    soundEngine.playUnlockSparkle();
    soundEngine.startMusic();
    setMusicOn(true);
    setStage('MESSAGES');
    launchConfetti({ mode: 'shower' });
  };

  const handleToggleMusic = () => {
    if (musicOn) {
      soundEngine.stopMusic();
      setMusicOn(false);
    } else {
      soundEngine.startMusic();
      setMusicOn(true);
    }
  };

  const handleNavHonestNote = () => {
    soundEngine.playKeypadTap();
    setStage(noteApproved ? 'HONEST_NOTE' : 'CHECKIN');
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col">
      {/* Floating Pastel Balloons across screen after unlock */}
      <FloatingBalloons active={isUnlocked} />

      {/* Compact Sticky Top Bar (3-zone contract, <= 15% mobile height) */}
      {isUnlocked && (
        <header className="sticky top-0 z-40 h-14 border-b border-[#ebd6df]/80 bg-[#fff8fa]/85 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
            {/* Zone 1: Single-line Brand Wordmark */}
            <button
              type="button"
              onClick={() => setStage('MESSAGES')}
              className="font-display text-lg sm:text-xl font-semibold text-[#361f2b] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674] rounded-md"
            >
              Pratiksha
            </button>

            {/* Zone 2: Concise single-line stage links */}
            <nav
              aria-label="Birthday sections"
              className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-[#6c4d5d] overflow-x-auto"
            >
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeypadTap();
                  setStage('MESSAGES');
                }}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  stage === 'MESSAGES'
                    ? 'border-[#b56674] text-[#361f2b]'
                    : 'border-transparent hover:text-[#361f2b]'
                }`}
              >
                Messages
              </button>
              <button
                type="button"
                onClick={handleNavHonestNote}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  stage === 'CHECKIN' || stage === 'HONEST_NOTE'
                    ? 'border-[#b56674] text-[#361f2b]'
                    : 'border-transparent hover:text-[#361f2b]'
                }`}
              >
                Honest Note
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playKeypadTap();
                  setStage('HUB');
                }}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
                  stage === 'HUB'
                    ? 'border-[#b56674] text-[#361f2b]'
                    : 'border-transparent hover:text-[#361f2b]'
                }`}
              >
                Activities
              </button>
            </nav>

            {/* Zone 3: Single Primary Action (Music On/Off Toggle) */}
            <div className="shrink-0">
              <button
                type="button"
                onClick={handleToggleMusic}
                aria-pressed={musicOn}
                className="min-h-[38px] px-3 sm:px-4 py-1.5 rounded-xl border border-[#e3c6d2] bg-white text-xs font-semibold text-[#543746] transition-colors hover:border-[#c98a82] hover:bg-[#fdf2f6] flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b56674]"
              >
                {musicOn ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-[#b56674]" />
                    <span>Music On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-[#8a6a7b]" />
                    <span>Music Off</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content Stage */}
      <div className="relative z-20 flex-1 flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {stage === 'LOCKED' && (
            <motion.div
              key="locked"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <PasscodeLock onUnlock={handleUnlock} />
            </motion.div>
          )}

          {stage === 'MESSAGES' && (
            <motion.div
              key="messages"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <SwipeableCardDeck
                kicker="Birthday Wishes · Tap Floating Balloons Anytime"
                title="For You, Pratiksha"
                subtitle="Swipe through each card gently—and tap any drifting pastel balloon to pop it into confetti."
                cards={HEARTFELT_BIRTHDAY_CARDS}
                variant="birthday"
                completeLabel="Continue"
                onComplete={() => {
                  soundEngine.playChime(920);
                  setStage('CHECKIN');
                }}
              />
            </motion.div>
          )}

          {stage === 'CHECKIN' && (
            <motion.div
              key="checkin"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <HeadspaceCheckIn
                onReadNote={() => {
                  setNoteApproved(true);
                  setStage('HONEST_NOTE');
                }}
                onSkipToHub={() => setStage('HUB')}
              />
            </motion.div>
          )}

          {stage === 'HONEST_NOTE' && (
            <motion.div
              key="honest-note"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <SwipeableCardDeck
                kicker="Heart to Heart"
                title="A Friend's Honest Note"
                subtitle="Five gentle reminders from someone who genuinely wants to see you smile, grow, and win."
                cards={HONEST_NOTE_CARDS}
                variant="honest"
                completeLabel="Open Games & Wish"
                onComplete={() => {
                  soundEngine.playChime(980);
                  setStage('HUB');
                }}
                secondaryActionLabel="Skip to Games & Wish for Now"
                onSecondaryAction={() => setStage('HUB')}
              />
            </motion.div>
          )}

          {stage === 'HUB' && (
            <motion.div
              key="hub"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <ActivitiesHub />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
